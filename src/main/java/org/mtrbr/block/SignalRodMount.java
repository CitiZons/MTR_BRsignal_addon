package org.mtrbr.block;

import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.BooleanProperty;

/** Explicit visual option. Existing worlds and newly placed signs retain their original rods. */
public final class SignalRodMount {
    public static final BooleanProperty ADAPTED=BooleanProperty.create("adapted_rod");
    private SignalRodMount() {}
    public static boolean adapted(BlockState state) { return state.hasProperty(ADAPTED) && state.getValue(ADAPTED); }
}
