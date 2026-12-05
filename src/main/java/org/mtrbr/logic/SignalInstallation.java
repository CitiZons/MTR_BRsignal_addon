package org.mtrbr.logic;

/** Shared installation math, with no collision displacement. Distances are model units. */
public final class SignalInstallation {
    private SignalInstallation() {}
    public static float headForward(boolean post) { return post ? -6F : 0; }
    public static String mastPart(boolean up,boolean down) { return up ? (down?"middle":"bottom") : (down?"top":"single"); }
    public static int nextArrowCombination(boolean top, boolean adapted) {
        return ((adapted ? 2 : 0) + (top ? 1 : 0) + 1) % 4;
    }
    public static int rotation(int rotation,boolean cardinalOnly) {
        return Math.floorMod(cardinalOnly?Math.round(rotation/4F)*4:rotation,16);
    }
}
