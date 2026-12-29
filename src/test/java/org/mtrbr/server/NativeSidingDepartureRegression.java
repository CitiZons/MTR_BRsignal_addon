package org.mtrbr.server;

import org.mtr.core.data.Depot;
import org.mtr.core.data.PathData;
import org.mtr.core.data.Position;
import org.mtr.core.data.Rail;
import org.mtr.core.data.Siding;
import org.mtr.core.data.TransportMode;
import org.mtr.core.tool.Angle;
import org.mtr.libraries.it.unimi.dsi.fastutil.longs.LongArrayList;
import org.mtr.libraries.it.unimi.dsi.fastutil.objects.ObjectArrayList;

import java.lang.reflect.Field;
import java.util.List;

/** Actual MTR 4.0.3 Siding/PathData fixtures, no transformed-game runtime needed. */
public final class NativeSidingDepartureRegression {
    private static final long DEPARTURE = 1234;
    private static final String ENTRY = "pathSidingToMainRoute";
    private static final String MAIN = "pathMainRoute";
    private static final String RETURN = "pathMainRouteToSiding";

    private static Siding siding(TransportMode mode, boolean repeating, String... ready) throws Exception {
        var a = new Position(0, 0, 0);
        var b = new Position(20, 0, 0);
        var siding = new Siding(a, b, 20, mode, null);
        var depot = new Depot(mode, null);
        depot.setRepeatInfinitely(repeating);
        siding.area = depot;
        siding.setUnlimitedVehicles(true);
        var rail = Rail.newRail(a, Angle.E, b, Angle.W, Rail.Shape.QUADRATIC, 0, new ObjectArrayList<>(),
                80, 80, false, false, false, false, false, mode);
        for (String list : ready) path(siding, list).add(new PathData(rail, 0, 0, -1, a, b));
        return siding;
    }

    private static Object field(Siding siding, String name) throws Exception {
        Field f = Siding.class.getDeclaredField(name);
        f.setAccessible(true);
        return f.get(siding);
    }

    @SuppressWarnings("unchecked")
    private static List<PathData> path(Siding siding, String name) throws Exception {
        return (List<PathData>) field(siding, name);
    }

    private static LongArrayList departures(Siding siding) throws Exception {
        return (LongArrayList) field(siding, "departures");
    }

    // The HEAD mixin performs this guard before invoking the existing native method.
    private static boolean add(Siding siding) throws Exception {
        return !NativeSidingDepartureGuard.shouldReject(siding, path(siding, ENTRY), path(siding, MAIN),
                path(siding, RETURN)) && siding.addDeparture(DEPARTURE);
    }

    private static void check(boolean value, String message) {
        if (!value) throw new AssertionError(message);
    }

    public static void run() throws Exception {
        // Native 4.0.3 regression: a siding without any generated train path falsely succeeds.
        var unpatched = siding(TransportMode.TRAIN, false);
        check(unpatched.addDeparture(DEPARTURE) && departures(unpatched).size() == 1, "reproduce original MTR defect");
        for (String[] lists : List.of(new String[]{}, new String[]{MAIN, RETURN},
                new String[]{ENTRY, RETURN}, new String[]{ENTRY, MAIN})) {
            var invalid = siding(TransportMode.TRAIN, false, lists);
            check(!add(invalid) && departures(invalid).isEmpty(), "invalid train siding must not consume a departure");
        }
        var orphan = siding(TransportMode.TRAIN, false, ENTRY, MAIN, RETURN);
        orphan.area = null;
        check(!add(orphan) && departures(orphan).isEmpty(), "orphan train siding rejected");
        var invalid = siding(TransportMode.TRAIN, false);
        var valid = siding(TransportMode.TRAIN, false, ENTRY, MAIN, RETURN);
        // Depot's native round-robin loop tries the next siding after a false return.
        int assigned = -1;
        var candidates = List.of(invalid, valid);
        for (int i = 0; i < candidates.size(); i++) {
            if (add(candidates.get(i))) { assigned = i; break; }
        }
        check(assigned == 1 && departures(invalid).isEmpty() && departures(valid).size() == 1,
                "departure assigned once to the following valid train siding");
        var loop = siding(TransportMode.TRAIN, true, ENTRY, MAIN);
        check(add(loop) && departures(loop).contains(DEPARTURE), "infinite loop needs no return path");
        var incompleteLoop = siding(TransportMode.TRAIN, true, MAIN);
        check(!add(incompleteLoop), "infinite loop still needs the siding entry path");
        var manual = siding(TransportMode.TRAIN, false);
        manual.setIsManual(true);
        check(!add(manual) && departures(manual).isEmpty(), "native manual policy unchanged");
        var limited = siding(TransportMode.TRAIN, false);
        limited.setMaxVehicles(1);
        check(!NativeSidingDepartureGuard.shouldReject(limited, path(limited, ENTRY), path(limited, MAIN), path(limited, RETURN))
                && !add(limited), "native limited policy unchanged");
        var boat = siding(TransportMode.BOAT, false);
        check(add(boat) && departures(boat).size() == 1, "non-train mode unchanged");
        System.out.println("Native unlimited siding departure regression: 12 cases PASS");
    }

    public static void main(String[] args) throws Exception { run(); }
}
