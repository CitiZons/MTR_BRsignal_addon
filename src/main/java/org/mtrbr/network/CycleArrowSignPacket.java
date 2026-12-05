package org.mtrbr.network;

import java.util.function.Supplier;
import net.minecraft.core.BlockPos;
import net.minecraft.network.FriendlyByteBuf;
import net.minecraftforge.network.NetworkEvent;
import org.mtrbr.block.*;
import org.mtrbr.logic.SignalInstallation;

/** Server reads and updates both visual choices atomically. */
public record CycleArrowSignPacket(BlockPos pos) {
    public static void encode(CycleArrowSignPacket m,FriendlyByteBuf b) { b.writeBlockPos(m.pos); }
    public static CycleArrowSignPacket decode(FriendlyByteBuf b) { return new CycleArrowSignPacket(b.readBlockPos()); }
    public static void handle(CycleArrowSignPacket m,Supplier<NetworkEvent.Context> supplier) {
        var context=supplier.get();
        context.enqueueWork(()->{
            var player=context.getSender(); if(player==null) return;
            var level=player.serverLevel(); if(!PacketValidation.canEdit(player,level,m.pos)) return;
            var state=level.getBlockState(m.pos);
            if(!(state.getBlock() instanceof SpeedSignBlock sign) || !sign.isArrow()) return;
            int next=SignalInstallation.nextArrowCombination(SpeedSignBlock.mount(state)==SpeedSignMount.TOP,SignalRodMount.adapted(state));
            var updated=SpeedSignBlock.withMount(state,next%2==1?SpeedSignMount.TOP:SpeedSignMount.BOTTOM)
                    .setValue(SignalRodMount.ADAPTED,next>=2);
            level.setBlock(m.pos,updated,3);
            SpeedSignBlock.alignCompanion(level,m.pos,updated);
        });context.setPacketHandled(true);
    }
}
