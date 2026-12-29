package org.mtrbr.server;

import org.mtr.core.data.PathData;
import org.mtr.core.data.Siding;
import org.mtr.core.data.TransportMode;

import java.util.List;

/** Mirrors MTR's path-list readiness condition for unlimited train departures. */
public final class NativeSidingDepartureGuard {
    private NativeSidingDepartureGuard() {}

    public static boolean shouldReject(Siding siding, List<PathData> entry, List<PathData> main, List<PathData> returning) {
        if (siding.getTransportModeOrdinal() != TransportMode.TRAIN.ordinal() || !siding.getIsUnlimited()) return false;
        return siding.area == null || entry.isEmpty() || main.isEmpty()
                || (!siding.area.getRepeatInfinitely() && returning.isEmpty());
    }
}
