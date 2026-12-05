package org.mtrbr.block;

import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.AABB;
import org.mtr.mod.block.BlockSignalBase;
import org.mtrbr.ColourLightSignals;

public final class ColourLightSignalBlockEntity extends BlockSignalBase.BlockEntityBase {
    public ColourLightSignalBlockEntity(BlockPos pos,BlockState state) {
        super(new org.mtr.mapping.holder.BlockEntityType<>(ColourLightSignals.ENTITY.get()),false,
                new org.mtr.mapping.holder.BlockPos(pos),new org.mtr.mapping.holder.BlockState(state));
    }
    @Override public AABB getRenderBoundingBox() {
        return new AABB(getPos2().data).inflate(1,1,1);
    }
}
