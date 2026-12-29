package org.mtrbr.web;

import net.minecraft.nbt.CompoundTag;
import org.mtrbr.data.WebTokenPermissionsSavedData;
import org.mtrbr.server.RouteRequestManager;
import org.mtrbr.server.RouteRequestManager.DispatchResult;
import org.mtrbr.server.PathSnapshot;
import org.mtrbr.server.RequestState;
import org.mtr.libraries.com.google.gson.JsonObject;
import org.mtr.libraries.com.google.gson.JsonParser;

import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/** Token ownership, lifecycle and persistent generation restrictions without a game server. */
public final class WebSessionRegression {
	public static void main(String[] args) throws Exception {
		try {
			permissions();
			ownership();
			activeList();
			quarantineRemoval();
			queuedRemoval();
			platformGeometry();
			occupancyIndex();
			dispatchOutcomes();
			requestDiagnostics();
			System.out.println("Web regression: 9 cases passed.");
		} finally {
			WebSessionManager.reset();
			WebTopologySnapshot.reset();
			PlatformGeometryCache.resetAll();
		}
	}

	private static void permissions() {
		WebSessionManager.reset();
		final UUID player = UUID.randomUUID(), other = UUID.randomUUID();
		final var permissions = new WebTokenPermissionsSavedData();
		check(permissions.isEnabled(player), "generation defaults to enabled");
		check(!WebSessionManager.issue(player, false, permissions.isEnabled(player)).issued(), "non-operator cannot gain dispatch credentials");
		final String existing = WebSessionManager.issue(player, true, permissions.isEnabled(player)).token();
		check(!existing.isEmpty(), "enabled operator can generate");
		permissions.setEnabled(player, false);
		final var loaded = WebTokenPermissionsSavedData.load(permissions.save(new CompoundTag()));
		check(!loaded.isEnabled(player) && loaded.isEnabled(other), "restriction survives NBT reload and stays player-specific");
		check(!WebSessionManager.issue(player, true, loaded.isEnabled(player)).issued(), "disabled generation is rejected at issue service");
		check(WebSessionManager.list(player).size() == 1, "denial creates no token");
		check(WebSessionManager.listActive().get(player).get(0).token().equals(existing), "generation ban does not revoke an existing token");
		loaded.setEnabled(player, true);
		final var restored = WebTokenPermissionsSavedData.load(loaded.save(new CompoundTag()));
		check(restored.isEnabled(player) && WebSessionManager.issue(player, true, restored.isEnabled(player)).issued(), "enable persists and restores issuance");
	}

	private static void ownership() {
		WebSessionManager.reset();
		final UUID player = UUID.randomUUID(), other = UUID.randomUUID();
		final String first = WebSessionManager.issue(player, true, true).token();
		final String second = WebSessionManager.issue(player, true, true).token();
		final String third = WebSessionManager.issue(player, true, true).token();
		check(!WebSessionManager.revoke(other, second), "cannot revoke another player's token");
		check(WebSessionManager.list(other).isEmpty(), "personal list isolates owners");
		check(WebSessionManager.revoke(player, 1), "legacy numbered command still works");
		check(WebSessionManager.revoke(player, second), "chat selection revokes original token after renumbering");
		check(!WebSessionManager.revoke(player, second), "repeated stale chat click cannot revoke another token");
		check(WebSessionManager.list(player).stream().map(WebSessionManager.TokenView::token).toList().equals(List.of(third)), "remaining token is untouched");
		check(!WebSessionManager.listActive().get(player).stream().anyMatch(view -> view.token().equals(first)), "revoked token excluded from OP list");
		for (int i = 0; i < 4; i++) check(WebSessionManager.issue(player, true, true).issued(), "issuance up to limit");
		check(!WebSessionManager.issue(player, true, true).issued(), "five-token limit enforced");
	}

	private static void activeList() throws Exception {
		WebSessionManager.reset();
		final UUID active = UUID.randomUUID(), offline = UUID.randomUUID(), expired = UUID.randomUUID(), leaked = UUID.randomUUID();
		final String activeToken = WebSessionManager.issue(active, true, true).token();
		WebSessionManager.issue(offline, true, true);
		WebSessionManager.invalidateForOfflinePlayer(offline);
		final String expiredToken = WebSessionManager.issue(expired, true, true).token();
		final String leakedToken = WebSessionManager.issue(leaked, true, true).token();
		final Field sessionsField = WebSessionManager.class.getDeclaredField("SESSIONS");
		sessionsField.setAccessible(true);
		@SuppressWarnings("unchecked") final Map<String, Object> sessions = (Map<String, Object>) sessionsField.get(null);
		final var constructor = sessions.get(expiredToken).getClass().getDeclaredConstructors()[0];
		constructor.setAccessible(true);
		sessions.put(expiredToken, constructor.newInstance(expired, 0L, "", WebSessionManager.Status.ACTIVE, 0L));
		sessions.put(leakedToken, constructor.newInstance(leaked, Long.MAX_VALUE, "device", WebSessionManager.Status.LEAKED, 0L));
		final var all = WebSessionManager.listActive();
		check(all.size() == 1 && all.get(active).get(0).token().equals(activeToken), "OP list groups only live, non-leaked, non-expired tokens by owner");
		check(WebSessionManager.list(expired).isEmpty(), "listing expires stale tokens before displaying them");
	}

	private static void quarantineRemoval() {
		WebTopologySnapshot.reset();
		final long vehicle = 17L;
		final AtomicInteger removals = new AtomicInteger();
		final java.util.function.BooleanSupplier remove = () -> { removals.incrementAndGet(); return true; };
		check(WebTopologySnapshot.pendingRemoval(vehicle) == null
				&& !WebTopologySnapshot.consumePendingRemoval(vehicle, null, remove), "normal vehicle cannot be removed");
		check(WebTopologySnapshot.transitionQuarantine(vehicle, "quarantine", true), "quarantine");
		check(WebTopologySnapshot.pendingRemoval(vehicle) == null, "quarantine alone cannot be confirmed");
		check(WebTopologySnapshot.transitionQuarantine(vehicle, "delete_pending", true), "arm");
		final var canceled = WebTopologySnapshot.pendingRemoval(vehicle);
		check(WebTopologySnapshot.transitionQuarantine(vehicle, "cancel_delete", true), "cancel");
		check(!WebTopologySnapshot.consumePendingRemoval(vehicle, canceled, remove), "canceled confirmation cannot remove");
		check(WebTopologySnapshot.transitionQuarantine(vehicle, "delete_pending", true), "re-arm");
		final var pending = WebTopologySnapshot.pendingRemoval(vehicle);
		check(!WebTopologySnapshot.consumePendingRemoval(vehicle, canceled, remove), "old confirmation cannot consume a new arm");
		check(!WebTopologySnapshot.consumePendingRemoval(vehicle, pending, () -> false)
				&& WebTopologySnapshot.pendingRemoval(vehicle) == pending, "failed removal retains pending state");
		final var first = CompletableFuture.supplyAsync(() -> WebTopologySnapshot.consumePendingRemoval(vehicle, pending, remove));
		final var second = CompletableFuture.supplyAsync(() -> WebTopologySnapshot.consumePendingRemoval(vehicle, pending, remove));
		check(first.join() != second.join() && removals.get() == 1, "concurrent confirmations remove exactly once");
		check(WebTopologySnapshot.quarantineState(vehicle).equals("NORMAL"), "successful removal clears state");
	}

	private static void queuedRemoval() throws Exception {
		final List<Runnable> queue = new ArrayList<>();
		final AtomicInteger calls = new AtomicInteger();
		check(!WebTopologySnapshot.runRemoval(queue::add, () -> { calls.incrementAndGet(); return true; }, 0),
				"unstarted queue may time out without a side effect");
		queue.get(0).run();
		check(calls.get() == 0, "timed-out queued mutation never executes later");
		check(WebTopologySnapshot.runRemoval(Runnable::run, () -> { calls.incrementAndGet(); return true; }, 0)
				&& calls.get() == 1, "successful response reflects actual mutation");
		check(!WebTopologySnapshot.runRemoval(Runnable::run, () -> false, 0), "failure is returned");

		WebTopologySnapshot.reset();
		final long vehicle = 41L;
		check(WebTopologySnapshot.transitionQuarantine(vehicle, "quarantine", true), "quarantine for slow removal");
		check(WebTopologySnapshot.transitionQuarantine(vehicle, "delete_pending", true), "arm slow removal");
		final var pending = WebTopologySnapshot.pendingRemoval(vehicle);
		final CountDownLatch entered = new CountDownLatch(1), release = new CountDownLatch(1);
		final Thread[] worker = new Thread[1];
		boolean inProgress = false;
		try {
			try {
				WebTopologySnapshot.runRemoval(task -> {
					worker[0] = new Thread(task);
					worker[0].start();
					await(entered);
				}, () -> WebTopologySnapshot.consumePendingRemoval(vehicle, pending, () -> {
					entered.countDown();
					await(release);
					calls.incrementAndGet();
					return true;
				}), 0);
			} catch (WebTopologySnapshot.RemovalInProgressException expected) {
				inProgress = true;
			}
			check(inProgress && calls.get() == 1, "started timeout is pending, not false success or an unbounded wait");
			check(!WebTopologySnapshot.transitionQuarantine(vehicle, "cancel_delete", true), "cannot cancel once cleanup has begun");
			check(!WebTopologySnapshot.consumePendingRemoval(vehicle, pending, () -> { calls.incrementAndGet(); return true; }),
					"duplicate cleanup rejected while first is running");
		} finally {
			release.countDown();
		}
		worker[0].join(2_000);
		check(!worker[0].isAlive() && calls.get() == 2 && WebTopologySnapshot.pendingRemoval(vehicle) == null,
				"slow cleanup completes exactly once and clears pending state");

		check(WebTopologySnapshot.transitionQuarantine(vehicle, "quarantine", true), "quarantine for failing removal");
		check(WebTopologySnapshot.transitionQuarantine(vehicle, "delete_pending", true), "arm failing removal");
		final var retry = WebTopologySnapshot.pendingRemoval(vehicle);
		try {
			WebTopologySnapshot.runRemoval(Runnable::run, () -> WebTopologySnapshot.consumePendingRemoval(vehicle, retry,
					() -> { throw new IllegalStateException("fixture failure"); }), 0);
			throw new AssertionError("removal exception must not look like success");
		} catch (java.util.concurrent.CompletionException exception) {
			check(exception.getCause() instanceof IllegalStateException, "cleanup exception reaches waiting caller");
		}
		check(WebTopologySnapshot.pendingRemoval(vehicle) == retry
				&& WebTopologySnapshot.transitionQuarantine(vehicle, "cancel_delete", true),
				"exception releases the pending claim, so operator can recover");
	}

	private static void await(CountDownLatch latch) {
		try {
			check(latch.await(2, TimeUnit.SECONDS), "fixture synchronization timed out");
		} catch (InterruptedException exception) {
			Thread.currentThread().interrupt();
			throw new AssertionError(exception);
		}
	}

	private static void platformGeometry() {
		PlatformGeometryCache.resetAll();
		final Map<String, Set<Long>> pending = new HashMap<>();
		for (long pos = 0; pos < 1_000; pos++) PlatformGeometryCache.queueRelevant(pending, "world", pos, false, false);
		check(pending.isEmpty(), "ordinary block events queue zero cache reads");
		for (long pos = 0; pos < 100; pos++) {
			PlatformGeometryCache.queueRelevant(pending, "world", pos, false, true);
			PlatformGeometryCache.queueRelevant(pending, "world", pos, true, false);
		}
		check(pending.get("world").size() == 100, "200 platform events coalesce to 100 final-state observations");
		check(!PlatformGeometryCache.updateObservedPosition("world", 1L, 0L, true), "unobserved chunk requests one initial scan");
		PlatformGeometryCache.replaceChunkSnapshot("world", 1L, Set.of(99L));
		final long revision = PlatformGeometryCache.getRevision("world");
		for (final long pos : pending.get("world")) {
			check(PlatformGeometryCache.updateObservedPosition("world", 1L, pos, true), "known chunk needs no rescan");
		}
		check(PlatformGeometryCache.getRevision("world") == revision + 99, "identical/canceled observation leaves revision unchanged");
		check(PlatformGeometryCache.isObservedPlatform("world", 1L, 0L), "added platform visible");
		check(PlatformGeometryCache.updateObservedPosition("world", 1L, 99L, false)
				&& !PlatformGeometryCache.isObservedPlatform("world", 1L, 99L), "removed platform no longer visible");
		final long after = PlatformGeometryCache.getRevision("world");
		PlatformGeometryCache.updateObservedPosition("world", 1L, 99L, false);
		check(PlatformGeometryCache.getRevision("world") == after, "repeated final state does not churn topology");
	}

	private static void occupancyIndex() {
		final Map<Long, Set<String>> occupied = new HashMap<>();
		WebTopologySnapshot.indexOccupiedSection(occupied, "a", Set.of(2L, 9L));
		WebTopologySnapshot.indexOccupiedSection(occupied, "b", Set.of(2L, -1L));
		WebTopologySnapshot.indexOccupiedSection(occupied, "c", Set.of());
		check(occupied.equals(Map.of(2L, Set.of("a", "b"), 9L, Set.of("a"), -1L, Set.of("b"))),
				"reverse index retains every occupied section and omits empty sections");
		final var labels = WebTopologySnapshot.indexDisplaySections(Map.of(2L, "b", -1L, "b", 9L, "a"));
		check(labels.equals(Map.of("a", List.of(9L), "b", List.of(-1L, 2L))),
				"only selected front labels appear, sorted by the same signed vehicle ID order");
	}

	private static void dispatchOutcomes() throws InterruptedException {
		final DispatchResult approved = new DispatchResult(true, "approved", "");
		final DispatchResult denied = new DispatchResult(false, "no_clearance", "blocked by another vehicle");
		check(WebTopologySnapshot.runDispatch(Runnable::run, () -> approved, 0).equals(approved), "true result is returned");
		check(WebTopologySnapshot.runDispatch(Runnable::run, () -> denied, 0).equals(denied), "actual refusal and detail reach caller");
		final JsonObject deniedJson = JsonParser.parseString(MtrbrWebServlet.commandJson(denied)).getAsJsonObject();
		check(!deniedJson.get("ok").getAsBoolean() && deniedJson.get("detail").getAsString().equals(denied.detail())
				&& MtrbrWebServlet.commandStatus(denied) == 409, "business rejection is not HTTP success");
		check(MtrbrWebServlet.commandStatus(approved) == 200 && MtrbrWebServlet.commandStatus(new DispatchResult(false, "DISPATCH_REJECTED", "")) == 403,
				"success and permission rejection have distinct HTTP statuses");
		final AtomicInteger calls = new AtomicInteger();
		final List<Runnable> queued = new ArrayList<>();
		final DispatchResult timeout = WebTopologySnapshot.runDispatch(queued::add, () -> { calls.incrementAndGet(); return approved; }, 0);
		check(timeout.reason().equals("DISPATCH_TIMEOUT") && !timeout.accepted(), "unstarted timeout is explicit");
		queued.get(0).run();
		check(calls.get() == 0, "expired queued command cannot execute later");
		final CountDownLatch entered = new CountDownLatch(1), release = new CountDownLatch(1);
		final Thread[] worker = new Thread[1];
		try {
			final DispatchResult pending = WebTopologySnapshot.runDispatch(task -> {
				worker[0] = new Thread(task);
				worker[0].start();
				await(entered);
			}, () -> { entered.countDown(); await(release); calls.incrementAndGet(); return approved; }, 0);
			check(pending.reason().equals("DISPATCH_IN_PROGRESS") && !pending.accepted() && MtrbrWebServlet.commandStatus(pending) == 409,
					"started but incomplete operation cannot report success");
		} finally {
			release.countDown();
		}
		worker[0].join(2000);
		check(!worker[0].isAlive() && calls.get() == 1, "started command finishes exactly once");
		check(RouteRequestManager.dispatchOnSimulationThread(null, 42, "approve", "stale").reason().equals("request_changed"),
				"stale request identity cannot authorize a different request");
	}

	private static void requestDiagnostics() {
		final RouteRequestManager.RequestSnapshot request = new RouteRequestManager.RequestSnapshot(17, "T17", RequestState.ACTIVE,
				15, 10, 40, 30, true, false, 58.5, "CL", "C", "B", 2, 1, 1, "17:path:1", "clearance limited", true, true, false);
		final var first = new PathSnapshot.PathTraversal(0, "first", 0, 10, null, null, 0, false, false, false, 0, false);
		final var second = new PathSnapshot.PathTraversal(1, "second", 10, 20, null, null, 0, false, false, false, 0, false);
		final var third = new PathSnapshot.PathTraversal(2, "third", 20, 30, null, null, 0, false, false, false, 0, false);
		final var outside = new PathSnapshot.PathTraversal(3, "outside", 30, 40, null, null, 0, false, false, false, 0, false);
		final var authorization = new RouteRequestManager.AuthorizedPath(17, "T17", null, List.of(first, second, third, outside),
				List.of(), 15, 30, List.of("block"), List.of(), "auth", 1);
		final JsonObject data = new JsonObject();
		WebTopologySnapshot.addRequestDetails(data, request, authorization);
		check(data.get("requestId").getAsString().equals("17:path:1") && data.get("reason").getAsString().equals("clearance limited")
				&& data.get("speedKmh").getAsDouble() == 58.5 && data.get("authorizationEndDistance").getAsDouble() == 30
				&& data.get("occupiedBlocks").getAsInt() == 2 && data.get("approveCandidate").getAsBoolean()
				&& !data.get("overrideCandidate").getAsBoolean(), "actual route diagnostics retain their values");
		check(data.getAsJsonArray("authorizedSections").toString().equals("[\"second\",\"third\"]"),
				"only effective authorization overlap is drawn, not past or future segments");
		WebTopologySnapshot.addRequestDetails(data, request, null);
		check(data.getAsJsonArray("authorizedSections").isEmpty(), "missing authorization snapshot does not fabricate cleared segments");
	}

	private static void check(boolean condition, String message) {
		if (!condition) throw new AssertionError(message);
	}
}
