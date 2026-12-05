package org.mtrbr.block;

import java.util.List;
import org.mtr.mapping.holder.*;
import org.mtr.mapping.mapper.BlockEntityExtension;
import org.mtr.mapping.tool.HolderBase;
import org.mtr.mod.block.BlockSignalLightBase;
import org.mtrbr.ColourLightSignals;
import org.mtrbr.data.ColourLightModels;

/** Native MTR signal contract with an independently authored single-sided head. */
public final class ColourLightSignalBlock extends BlockSignalLightBase {
    public static final EnumProperty<ColourLightMount> MOUNT=EnumProperty.of("mount",ColourLightMount.class);
    public static final BooleanProperty SINGLE_THREE=BooleanProperty.of("single_three_colour");
    private final String modelId;
    public ColourLightSignalBlock(String modelId) {
        super(new BlockSettings(net.minecraft.world.level.block.state.BlockBehaviour.Properties.of()
                .strength(1.5F).noOcclusion().dynamicShape()),3,16);
        this.modelId=modelId;
        setDefaultState2(getDefaultState2().with(new Property<>(MOUNT.data),ColourLightMount.POST)
                .with(new Property<>(SINGLE_THREE.data),true));
    }
    public String modelId() { return modelId.replace("classic","led"); }
    public int lenses() { return ColourLightModels.get(modelId).aspects(); }
    @Override public void addBlockProperties(List<HolderBase<?>> properties) {
        super.addBlockProperties(properties);properties.add(MOUNT);properties.add(SINGLE_THREE);
    }
    public static ColourLightMount mount(net.minecraft.world.level.block.state.BlockState state) { return state.getValue(MOUNT.data); }
    @Override public BlockState getPlacementState2(ItemPlacementContext context) {
        var nativeContext=context.data;
        var face=nativeContext.getClickedFace();
        var level=nativeContext.getLevel();var pos=nativeContext.getClickedPos();
        ColourLightMount mount=face==net.minecraft.core.Direction.DOWN?ColourLightMount.HANGING:
                face.getAxis().isHorizontal()?ColourLightMount.WALL:
                SignalSupportBlock.isSupport(level.getBlockState(pos.below()))?ColourLightMount.POST:ColourLightMount.FLOOR;
        return super.getPlacementState2(context).with(new Property<>(MOUNT.data),mount);
    }
    @Override public BlockEntityExtension createBlockEntity(BlockPos pos,BlockState state) {
        return new ColourLightSignalBlockEntity(pos.data,state.data);
    }
    @Override public net.minecraft.world.level.block.entity.BlockEntity newBlockEntity(net.minecraft.core.BlockPos pos,net.minecraft.world.level.block.state.BlockState state) {
        return new ColourLightSignalBlockEntity(pos,state);
    }
    @Override public BlockRenderType getRenderType2(BlockState state) { return BlockRenderType.ENTITYBLOCK_ANIMATED; }
    public ColourLightModels.Bounds bounds(net.minecraft.world.level.block.state.BlockState state) {
        return ColourLightModels.get(modelId).bounds().union(ColourLightModels.get(mount(state).asString2()).bounds());
    }
    @Override public VoxelShape getOutlineShape2(BlockState state,BlockView world,BlockPos pos,ShapeContext context) {
        var bounds=bounds(state.data).rotate(-org.mtr.mod.block.BlockSignalBase.getAngle(state));
        return new VoxelShape(net.minecraft.world.level.block.Block.box(bounds.x1(),bounds.y1(),bounds.z1(),
                bounds.x2(),bounds.y1()+bounds.collisionHeight(),bounds.z2()));
    }
    @Override public VoxelShape getCollisionShape2(BlockState state,BlockView world,BlockPos pos,ShapeContext context) {
        return getOutlineShape2(state,world,pos,context);
    }
}
