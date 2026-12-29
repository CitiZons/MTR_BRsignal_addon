package org.mtrbr.server;

import java.util.List;

/** Only called for a completed, nonempty TRAIN siding candidate, before native endpoint padding. */
public final class NativeTrainPathStartRepair {
    private NativeTrainPathStartRepair() {}

    @SuppressWarnings("unchecked")
    public static void restore(List<?> candidate, Object originalStart) {
        if (candidate == null || candidate.isEmpty() || originalStart == null) return;
        for (Object entry : candidate) if (entry == originalStart) return;
        ((List<Object>) candidate).add(0, originalStart);
    }
}
