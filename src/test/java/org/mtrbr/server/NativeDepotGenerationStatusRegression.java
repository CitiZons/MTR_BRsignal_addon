package org.mtrbr.server;

import org.mtr.core.data.Data;
import org.mtr.core.data.Depot;
import org.mtr.core.data.TransportMode;
import org.mtr.core.serializer.JsonReader;
import org.mtr.core.serializer.JsonWriter;
import org.mtr.libraries.com.google.gson.JsonObject;
import org.mtr.libraries.it.unimi.dsi.fastutil.longs.LongAVLTreeSet;

import java.lang.reflect.Field;
import java.lang.reflect.Method;

/** Actual MTR 4.0.3 completion/failure-counter behavior; no game launch needed. */
public final class NativeDepotGenerationStatusRegression {
    private NativeDepotGenerationStatusRegression() {}

    private static void require(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }

    public static void run() {
        try {
            final Depot depot = new Depot(TransportMode.TRAIN, new Data() {});
            final Method failure = Depot.class.getDeclaredMethod("sidingPathGenerationFailed");
            failure.setAccessible(true);
            final Field pendingField = Depot.class.getDeclaredField("generatingSidingIds");
            pendingField.setAccessible(true);
            final LongAVLTreeSet pending = (LongAVLTreeSet) pendingField.get(depot);

            require(NativeDepotGenerationStatus.completedStatus(depot, Depot.GeneratedStatus.SUCCESSFUL)
                    == Depot.GeneratedStatus.SUCCESSFUL, "all paths successful");
            pending.add(1); pending.add(2);
            failure.invoke(depot);
            depot.finishGeneratingPath(1);
            require(depot.getLastGeneratedStatus() == Depot.GeneratedStatus.NONE && pending.contains(2),
                    "do not finish while another siding is pending");
            depot.finishGeneratingPath(2);
            require(depot.getLastGeneratedStatus() == Depot.GeneratedStatus.SUCCESSFUL,
                    "reproduce native incorrect success with failed siding");
            final int[] count = {0};
            depot.getFailedPlatformIds((a, b) -> { throw new AssertionError("not a main-route failure"); }, value -> count[0] = value);
            require(count[0] == 1, "native counter retained");
            final Depot.GeneratedStatus corrected = NativeDepotGenerationStatus.completedStatus(depot, depot.getLastGeneratedStatus());
            require(corrected == Depot.GeneratedStatus.PATH_NOT_FOUND, "partial failure is not success");
            depot.updateGenerationStatus(depot.getLastGeneratedMillis(), corrected, 0, 0);
            depot.getFailedPlatformIds((a, b) -> { throw new AssertionError("do not invent failed platform IDs"); }, value -> count[0] = value);
            require(count[0] == 1 && depot.getLastGeneratedStatus() == Depot.GeneratedStatus.PATH_NOT_FOUND,
                    "client status and native failure details remain consistent");
            final JsonObject encoded = new JsonObject();
            depot.serializeFullData(new JsonWriter(encoded));
            final Depot decoded = new Depot(new JsonReader(encoded), new Data() {});
            count[0] = 0;
            decoded.getFailedPlatformIds((a, b) -> { throw new AssertionError("no false platform details after reload"); }, value -> count[0] = value);
            require(decoded.getLastGeneratedStatus() == Depot.GeneratedStatus.PATH_NOT_FOUND && count[0] == 1,
                    "status and siding count survive native serialization");
            failure.invoke(depot);
            require(NativeDepotGenerationStatus.completedStatus(depot, Depot.GeneratedStatus.SUCCESSFUL)
                    == Depot.GeneratedStatus.PATH_NOT_FOUND, "multiple failures still reported");
            for (var status : Depot.GeneratedStatus.values()) {
                if (status != Depot.GeneratedStatus.SUCCESSFUL)
                    require(NativeDepotGenerationStatus.completedStatus(depot, status) == status, "native failure status is preserved");
            }
            final Field countField = Depot.class.getSuperclass().getDeclaredField("lastGeneratedFailedSidingCount");
            countField.setAccessible(true);
            countField.setLong(depot, 0);
            require(NativeDepotGenerationStatus.completedStatus(depot, Depot.GeneratedStatus.SUCCESSFUL)
                    == Depot.GeneratedStatus.SUCCESSFUL, "next successful generation clears failure");
            System.out.println("Native depot generation status regression: PASS (pending, success, partial/multiple failures, details, retry)");
        } catch (ReflectiveOperationException e) {
            throw new AssertionError("Native depot generation status fixture failed", e);
        }
    }

    public static void main(String[] args) {
        run();
    }
}
