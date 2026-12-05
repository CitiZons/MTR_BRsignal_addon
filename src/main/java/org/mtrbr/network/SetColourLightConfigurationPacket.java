package org.mtrbr.network;

import java.util.function.Supplier;
import net.minecraft.core.BlockPos;
import net.minecraft.network.FriendlyByteBuf;
import net.minecraftforge.network.NetworkEvent;
import org.mtrbr.block.*;

/** C2S installation and single-aperture display configuration; never changes authority. */
public record SetColourLightConfigurationPacket(BlockPos pos,ColourLightMount mount,boolean singleThreeColour) {
    public static void encode(SetColourLightConfigurationPacket m,FriendlyByteBuf b) {
        b.writeBlockPos(m.pos);b.writeEnum(m.mount);b.writeBoolean(m.singleThreeColour);
    }
    public static SetColourLightConfigurationPacket decode(FriendlyByteBuf b) {
        return new SetColourLightConfigurationPacket(b.readBlockPos(),b.readEnum(ColourLightMount.class),b.readBoolean());
    }
    public static void handle(SetColourLightConfigurationPacket m,Supplier<NetworkEvent.Context> supplier) {
        var context=supplier.get();
        context.enqueueWork(()->{
            var player=context.getSender();if(player==null) return;
            var level=player.serverLevel();
            if(!PacketValidation.canEdit(player,level,m.pos)) return;
            var state=level.getBlockState(m.pos);
            if(!(state.getBlock() instanceof ColourLightSignalBlock)) return;
            level.setBlock(m.pos,state.setValue(ColourLightSignalBlock.MOUNT.data,m.mount)
                    .setValue(ColourLightSignalBlock.SINGLE_THREE.data,m.singleThreeColour),3);
        });
        context.setPacketHandled(true);
    }
}
