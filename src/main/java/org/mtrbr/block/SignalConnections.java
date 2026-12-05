package org.mtrbr.block;

import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.world.level.BlockGetter;
import net.minecraft.world.level.block.state.BlockState;

/** Rod ports include manually adapted devices and native MTR poles. */
public final class SignalConnections {
    private SignalConnections() {}
    public static boolean rod(BlockState state) {
        if(state.getBlock() instanceof SignalSupportBlock) return true;
        if(state.getBlock() instanceof ColourLightSignalBlock)
            return ColourLightSignalBlock.mount(state)==ColourLightMount.POST || ColourLightSignalBlock.mount(state)==ColourLightMount.HANGING || ColourLightSignalBlock.mount(state)==ColourLightMount.LEFT || ColourLightSignalBlock.mount(state)==ColourLightMount.RIGHT;
        if(state.getBlock() instanceof SpeedSignBlock) return true;
        if(state.getBlock() instanceof PositionLightSignalBlock) return IndicatorMount.isHanging(state);
        if(state.hasProperty(SignalRodMount.ADAPTED)) return SignalRodMount.adapted(state) || IndicatorMount.isHanging(state);
        return BuiltInRegistries.BLOCK.getKey(state.getBlock()).toString().equals("mtr:signal_pole");
    }
    public static boolean port(BlockState state,Direction side) {
        if(!rod(state)) return false;
        if(state.getBlock() instanceof SignalSupportBlock block) {
            if(block.modelId().equals("signal_mast_short")) return side==Direction.DOWN;
            return true;
        }
        if(side.getAxis().isHorizontal()) {
            if(state.getBlock() instanceof ColourLightSignalBlock) {
                var mount=ColourLightSignalBlock.mount(state);
                if(mount==ColourLightMount.LEFT || mount==ColourLightMount.RIGHT) {
                    var local=side;
                    int turns=Math.floorMod(Math.round(org.mtrbr.logic.SignalLogic.getSignalAngle(state)/90),4);
                    for(int i=0;i<turns;i++) local=local.getCounterClockWise();
                    return local==(mount==ColourLightMount.LEFT ? Direction.WEST : Direction.EAST);
                }
            }
            return false;
        }
        if(state.getBlock() instanceof ColourLightSignalBlock && (ColourLightSignalBlock.mount(state)==ColourLightMount.LEFT || ColourLightSignalBlock.mount(state)==ColourLightMount.RIGHT)) return false;
        if(state.getBlock() instanceof SpeedSignBlock sign) {
            if(side==Direction.DOWN) return !sign.isTextSign() || state.getValue(SpeedSignBlock.TEXT_POLE)!=TextSignPoleMount.HANGING;
            return sign.isTextSign() ? state.getValue(SpeedSignBlock.TEXT_POLE)!=TextSignPoleMount.BOTTOM
                    : SpeedSignBlock.mount(state).poleHeight(sign.isArrow())==1;
        }
        return true;
    }
    public static boolean beam(BlockState state) {
        return state.getBlock() instanceof SignalSupportBlock block && block.cardinalOnly();
    }
    public static boolean connected(BlockGetter level,BlockPos pos,Direction side) {
        var neighbor=level.getBlockState(pos.relative(side));
        // Device rods meet at the top/bottom boundary; horizontal joints are between support pieces.
        var own=level.getBlockState(pos);
        if(!port(own,side) || !port(neighbor,side.getOpposite())) return false;
        return side.getAxis().isVertical() || beam(own) || beam(neighbor);
    }
    public static int mask(BlockGetter level,BlockPos pos) {
        int mask=0;
        for(Direction side:Direction.values()) if(connected(level,pos,side)) mask|=1<<side.ordinal();
        return mask;
    }
}
