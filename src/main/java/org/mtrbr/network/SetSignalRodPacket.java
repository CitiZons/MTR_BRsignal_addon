package org.mtrbr.network;

import java.util.function.Supplier;
import net.minecraft.core.BlockPos;
import net.minecraft.network.FriendlyByteBuf;
import net.minecraftforge.network.NetworkEvent;
import org.mtrbr.block.SignalRodMount;

/** Manual opt-in rod model for existing displays/signs. */
public record SetSignalRodPacket(BlockPos pos,boolean adapted) {
    public static void encode(SetSignalRodPacket m,FriendlyByteBuf b) { b.writeBlockPos(m.pos);b.writeBoolean(m.adapted); }
    public static SetSignalRodPacket decode(FriendlyByteBuf b) { return new SetSignalRodPacket(b.readBlockPos(),b.readBoolean()); }
    public static void handle(SetSignalRodPacket m,Supplier<NetworkEvent.Context> supplier) {
        var context=supplier.get();
        context.enqueueWork(()->{
            var player=context.getSender();if(player==null) return;
            var level=player.serverLevel();if(!PacketValidation.canEdit(player,level,m.pos)) return;
            var state=level.getBlockState(m.pos);
            if(state.hasProperty(SignalRodMount.ADAPTED)) level.setBlock(m.pos,state.setValue(SignalRodMount.ADAPTED,m.adapted),3);
        });context.setPacketHandled(true);
    }
}
