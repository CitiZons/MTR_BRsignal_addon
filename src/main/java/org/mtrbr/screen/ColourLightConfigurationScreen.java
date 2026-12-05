package org.mtrbr.screen;

import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import org.mtrbr.block.*;
import org.mtrbr.network.*;

public final class ColourLightConfigurationScreen extends Screen {
    private final Screen parent;
    private final BlockPos pos;
    private ColourLightMount mount;
    private boolean three;
    public ColourLightConfigurationScreen(Screen parent,BlockPos pos) {
        super(Component.translatable("screen.mtr_brsignal_addon.colour_light.title"));this.parent=parent;this.pos=pos;
    }
    @Override protected void init() {
        if(minecraft.level==null || !(minecraft.level.getBlockState(pos).getBlock() instanceof ColourLightSignalBlock block)) { onClose();return; }
        var state=minecraft.level.getBlockState(pos);
        mount=ColourLightSignalBlock.mount(state);three=state.getValue(ColourLightSignalBlock.SINGLE_THREE.data);
        addRenderableWidget(Button.builder(mountLabel(),button->{
            mount=ColourLightMount.values()[(mount.ordinal()+1)%ColourLightMount.values().length];button.setMessage(mountLabel());
        }).bounds(width/2-120,height/2-35,240,20).build());
        if(block.lenses()==1) addRenderableWidget(Button.builder(modeLabel(),button->{three=!three;button.setMessage(modeLabel());})
                .bounds(width/2-120,height/2-8,240,20).build());
        addRenderableWidget(Button.builder(Component.translatable("gui.done"),button->{
            Network.CHANNEL.sendToServer(new SetColourLightConfigurationPacket(pos,mount,three));onClose();
        }).bounds(width/2-120,height/2+28,116,20).build());
        addRenderableWidget(Button.builder(Component.translatable("gui.cancel"),button->onClose()).bounds(width/2+4,height/2+28,116,20).build());
    }
    private Component mountLabel() { return Component.translatable("mount.mtr_brsignal_addon."+mount.asString2()); }
    private Component modeLabel() { return Component.translatable("screen.mtr_brsignal_addon.colour_light."+(three?"three_colour":"two_colour")); }
    @Override public void render(GuiGraphics graphics,int x,int y,float tick) {
        renderBackground(graphics);super.render(graphics,x,y,tick);graphics.drawCenteredString(font,title,width/2,height/2-65,0xFFFFFF);
    }
    @Override public void onClose() { minecraft.setScreen(parent); }
    @Override public boolean isPauseScreen() { return false; }
}
