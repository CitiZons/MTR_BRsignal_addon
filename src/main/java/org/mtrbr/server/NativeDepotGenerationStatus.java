package org.mtrbr.server;

import org.mtr.core.data.Depot;

/** Corrects the completion status without altering the native failure details or departure generation. */
public final class NativeDepotGenerationStatus {
    private NativeDepotGenerationStatus() {}

    public static Depot.GeneratedStatus completedStatus(Depot depot, Depot.GeneratedStatus status) {
        if (status != Depot.GeneratedStatus.SUCCESSFUL) return status;
        // The native counter is reset at the start of siding generation. MTR already
        // serializes it for the client; do not invent a second counter or platform IDs.
        final boolean[] failed = {false};
        depot.getFailedPlatformIds((start, end) -> {}, count -> failed[0] = count > 0);
        return failed[0] ? Depot.GeneratedStatus.PATH_NOT_FOUND : status;
    }
}
