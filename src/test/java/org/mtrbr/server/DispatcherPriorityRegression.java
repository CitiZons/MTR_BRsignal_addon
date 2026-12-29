package org.mtrbr.server;
import java.util.List;
final class DispatcherPriorityRegression {
    private static RouteRequest request(long id, long tick, int priority, RequestState target) {
        var r = new RouteRequest(id, "path", 1, tick, List.of(), List.of(), List.of());
        r.setManualPriority(priority);
        r.transitionTo(RequestState.APPROACHING, "fixture");
        r.transitionTo(RequestState.REQUESTED, "fixture");
        r.transitionTo(RequestState.CHECKING, "fixture");
        if (target == RequestState.CHECKING) return r;
        r.transitionTo(RequestState.WAITING, "fixture");
        if (target == RequestState.WAITING) return r;
        if (target == RequestState.DENIED || target == RequestState.REVOKED || target == RequestState.CANCELED) {
            r.transitionTo(target, "fixture"); return r;
        }
        r.transitionTo(RequestState.AUTHORIZED, "fixture");
        if (target == RequestState.AUTHORIZED) return r;
        r.transitionTo(RequestState.ACTIVE, "fixture");
        return r;
    }
    private static void selected(RouteRequest expected, RouteRequest... requests) {
        if (Dispatcher.selectFcfs(List.of(requests)).orElseThrow() != expected) {
            throw new AssertionError("wrong selected request: expected " + expected.getVehicleId());
        }
    }
    static void run() {
        var first=request(9,10,0,RequestState.WAITING);
        var sameTickLowId=request(1,10,0,RequestState.WAITING);
        var later=request(2,11,0,RequestState.WAITING);
        selected(sameTickLowId,later,first,sameTickLowId);
        // Preserve default FCFS and stable same-tick vehicle-ID ordering.
        selected(first,later,first);
        // User's existing /mtrbr priority must actually change competition order.
        later.setManualPriority(1000);
        selected(later,first,sameTickLowId,later);
        // /mtrbr approve uses 100000; an explicitly selected eligible request wins.
        first.setManualPriority(100000);
        selected(first,later,sameTickLowId,first);
        // Clearing preference restores original FCFS.
        first.setManualPriority(0); later.setManualPriority(0);
        selected(sameTickLowId,first,later,sameTickLowId);
        // Equal manual priorities still respect FCFS and deterministic tie-breaking.
        sameTickLowId.setManualPriority(9); first.setManualPriority(9); later.setManualPriority(9);
        selected(sameTickLowId,later,first,sameTickLowId);
        // Priority is not authorization; unsafe/terminal/checking requests remain ineligible.
        selected(first,request(20,0,100000,RequestState.DENIED),request(21,0,100000,RequestState.REVOKED),
                 request(23,0,100000,RequestState.CANCELED),request(24,0,100000,RequestState.CHECKING),first);
        // Existing ACTIVE/AUTHORIZED continuation eligibility and ordinary order remain.
        var active=request(5,5,0,RequestState.ACTIVE);
        var authorized=request(6,6,0,RequestState.AUTHORIZED);
        selected(active,authorized,active,request(0,100,0,RequestState.WAITING));
        if (Dispatcher.selectFcfs(List.of()).isPresent()) throw new AssertionError("empty request list");
        System.out.println("Dispatcher priority regression: 9 cases PASS");
    }
    public static void main(String[] args) { run(); }
}
