package org.mtrbr.block;

import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.world.item.context.BlockPlaceContext;
import net.minecraft.world.level.BlockGetter;
import net.minecraft.world.level.LevelAccessor;
import net.minecraft.world.level.block.*;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.*;
import net.minecraft.world.level.block.state.properties.*;
import net.minecraft.world.phys.shapes.*;
import org.mtrbr.data.ColourLightModels;

/** Modular mast, wall/offset brackets, hangers and gantry beams. */
public final class SignalSupportBlock extends Block implements EntityBlock {
    public static final IntegerProperty ROTATION=BlockStateProperties.ROTATION_16;
    public static final BooleanProperty UP=BooleanProperty.create("up");
    public static final BooleanProperty DOWN=BooleanProperty.create("down");
    private final String modelId;
    public SignalSupportBlock(String id) {
        super(Properties.of().strength(1.5F).noOcclusion().dynamicShape());modelId=id;
        registerDefaultState(defaultBlockState().setValue(ROTATION,0).setValue(UP,false).setValue(DOWN,false));
    }
    public String modelId() { return modelId; }
    public boolean cardinalOnly() { return modelId.startsWith("signal_arm_") || modelId.equals("signal_wall_bracket") || modelId.equals("signal_gantry_beam"); }
    public float angle(BlockState state) { return normalize(state.getValue(ROTATION))*22.5F; }
    public String modelId(BlockState state) {
        if(!modelId.equals("signal_mast_auto")) return modelId;
        return modelId+"_"+part(state.getValue(UP),state.getValue(DOWN));
    }
    public String connectedModel(BlockState state,BlockGetter level,BlockPos pos) {
        if(!cardinalOnly()) {
            if(modelId.equals("signal_mast_auto")) return modelId+"_"+part(SignalConnections.connected(level,pos,Direction.UP),SignalConnections.connected(level,pos,Direction.DOWN) || !level.getBlockState(pos.below()).isFaceSturdy(level,pos.below(),Direction.UP));
            return modelId(state);
        }
        int world=SignalConnections.mask(level,pos), local=world&3;
        for(var direction:Direction.Plane.HORIZONTAL) {
            if((world&(1<<direction.ordinal()))==0) continue;
            var rotated=direction;
            for(int i=0;i<Math.floorMod(Math.round(angle(state)/90),4);i++) rotated=rotated.getCounterClockWise();
            local|=1<<rotated.ordinal();
        }
        return modelId+"_connections_"+local;
    }
    public static String part(boolean up,boolean down) { return org.mtrbr.logic.SignalInstallation.mastPart(up,down); }
    private BlockState connections(BlockState state,BlockGetter level,BlockPos pos) {
        if(!modelId.equals("signal_mast_auto")) return state;
        return state.setValue(UP,SignalConnections.connected(level,pos,Direction.UP))
                .setValue(DOWN,SignalConnections.connected(level,pos,Direction.DOWN));
    }
    public static boolean isSupport(BlockState state) { return state.getBlock() instanceof SignalSupportBlock; }
    public static boolean isMast(BlockState state) {
        return state.getBlock() instanceof SignalSupportBlock block &&
                (block.modelId.startsWith("signal_mast") || block.modelId.equals("signal_hanger"));
    }
    @Override protected void createBlockStateDefinition(StateDefinition.Builder<Block,BlockState> builder) { builder.add(ROTATION,UP,DOWN); }
    @Override public BlockState getStateForPlacement(BlockPlaceContext context) {
        int rotation=cardinalOnly()?Math.floorMod(Math.round(context.getRotation()/90F)*4,16):Math.floorMod(Math.round(context.getRotation()/22.5F),16);
        return connections(defaultBlockState().setValue(ROTATION,rotation),context.getLevel(),context.getClickedPos());
    }
    @Override public BlockState updateShape(BlockState state,Direction side,BlockState neighbor,LevelAccessor level,BlockPos pos,BlockPos neighborPos) {
        return connections(state,level,pos);
    }
    private int normalize(int rotation) { return org.mtrbr.logic.SignalInstallation.rotation(rotation,cardinalOnly()); }
    @Override public BlockState rotate(BlockState state,Rotation rotation) { return state.setValue(ROTATION,normalize(rotation.rotate(state.getValue(ROTATION),16))); }
    @Override public BlockState mirror(BlockState state,Mirror mirror) { return state.setValue(ROTATION,normalize(mirror.mirror(state.getValue(ROTATION),16))); }
    @Override public RenderShape getRenderShape(BlockState state) { return RenderShape.ENTITYBLOCK_ANIMATED; }
    @Override public VoxelShape getShape(BlockState state,BlockGetter level,BlockPos pos,CollisionContext context) {
        var b=ColourLightModels.get(connectedModel(state,level,pos)).bounds().rotate(-angle(state));
        return Block.box(b.x1(),b.y1(),b.z1(),b.x2(),b.y2(),b.z2());
    }
    @Override public BlockEntity newBlockEntity(BlockPos pos,BlockState state) { return new SignalSupportBlockEntity(pos,state); }
}
