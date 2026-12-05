package org.mtrbr.render;

import net.minecraft.client.Minecraft;

/** Use the normal block-entity renderer throughout the loaded render distance. */
public final class SignalFarRenderer {
    private SignalFarRenderer() {}
    public static int viewDistance() {
        return Math.max(64,(Minecraft.getInstance().options.getEffectiveRenderDistance()+1)*16);
    }
}
