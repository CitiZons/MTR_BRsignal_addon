package org.mtrbr.block;

import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import org.mtrbr.ColourLightSignals;

public final class SignalSupportBlockEntity extends BlockEntity {
    public SignalSupportBlockEntity(BlockPos pos,BlockState state) { super(ColourLightSignals.SUPPORT_ENTITY.get(),pos,state); }
}
