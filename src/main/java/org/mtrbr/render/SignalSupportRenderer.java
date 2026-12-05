package org.mtrbr.render;

import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.blockentity.*;
import org.mtrbr.block.*;

public final class SignalSupportRenderer implements BlockEntityRenderer<SignalSupportBlockEntity> {
    public SignalSupportRenderer(BlockEntityRendererProvider.Context context) {}
    @Override public int getViewDistance() { return SignalFarRenderer.viewDistance(); }
    @Override public void render(SignalSupportBlockEntity entity,float tick,PoseStack stack,MultiBufferSource buffers,int light,int overlay) {
        if(entity.getLevel()==null) return;
        if(entity.getBlockState().getBlock() instanceof SignalSupportBlock block) {
            float angle=block.angle(entity.getBlockState());
            ColourLightSignalRenderer.drawModel(block.connectedModel(entity.getBlockState(),entity.getLevel(),entity.getBlockPos()),entity.getBlockPos(),angle,0,light);
            for(var side:new net.minecraft.core.Direction[]{net.minecraft.core.Direction.UP,net.minecraft.core.Direction.DOWN}) {
                var neighbor=entity.getLevel().getBlockState(entity.getBlockPos().relative(side));
                if(neighbor.getBlock() instanceof ColourLightSignalBlock && ColourLightSignalBlock.mount(neighbor)==ColourLightMount.HANGING) {
                    ColourLightSignalRenderer.drawModel("rear_offset_joint",entity.getBlockPos(),org.mtrbr.logic.SignalLogic.getSignalAngle(neighbor),side==net.minecraft.core.Direction.UP?12F/16:0,light);
                } else if(SignalRodMount.adapted(neighbor) && !(neighbor.getBlock() instanceof SpeedSignBlock) && !(neighbor.getBlock() instanceof PositionLightSignalBlock)) {
                    float deviceAngle=org.mtrbr.logic.SignalLogic.getIndicatorAngle(neighbor);
                    boolean led=neighbor.getBlock() instanceof LedIndicatorBlock;
                    ColourLightSignalRenderer.drawModel(led?"rear_offset_joint":"front_offset_joint",entity.getBlockPos(),led?deviceAngle:deviceAngle+180,side==net.minecraft.core.Direction.UP?12F/16:0,light);
                }
            }
            if(!block.cardinalOnly()) for(var side:net.minecraft.core.Direction.Plane.HORIZONTAL) {
                if(!SignalConnections.connected(entity.getLevel(),entity.getBlockPos(),side)) continue;
                float heading=switch(side) { case WEST -> 0;case EAST -> 180;case NORTH -> 90;default -> 270; };
                ColourLightSignalRenderer.drawModel("side_joint_left",entity.getBlockPos(),heading,0,light);
            }
        }
    }
}
