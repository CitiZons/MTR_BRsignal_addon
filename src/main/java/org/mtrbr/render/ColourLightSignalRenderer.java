package org.mtrbr.render;

import com.google.gson.JsonParser;
import com.mojang.blaze3d.vertex.PoseStack;
import java.util.*;
import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.blockentity.*;
import net.minecraft.core.BlockPos;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.level.block.entity.BlockEntity;
import org.mtr.mapping.holder.Identifier;
import org.mtr.mapping.mapper.GraphicsHolder;
import org.mtr.mod.client.IDrawing;
import org.mtr.mod.render.*;
import org.mtrbr.MTRBR;
import org.mtrbr.block.*;
import org.mtrbr.client.ServerAspectCache;
import org.mtrbr.data.ColourLightModels;
import org.mtrbr.logic.ColourLightDisplay;
import org.mtrbr.logic.SignalLogic;

/** Same LIGHT / LIGHT_TRANSLUCENT pipeline as the route indicators; housing stays naturally lit. */
public final class ColourLightSignalRenderer implements BlockEntityRenderer<ColourLightSignalBlockEntity> {
    private static final Map<String,Map<String,List<RepeatingSignalModel.Surface>>> SURFACES=new HashMap<>();
    public ColourLightSignalRenderer(BlockEntityRendererProvider.Context context) {}
    public static void clearCache() { SURFACES.clear(); }
    @Override public int getViewDistance() { return SignalFarRenderer.viewDistance(); }

    @Override public void render(ColourLightSignalBlockEntity entity,float tick,PoseStack stack,MultiBufferSource buffers,int light,int overlay) {
        var state=entity.getBlockState();
        if(entity.getLevel()==null || !(state.getBlock() instanceof ColourLightSignalBlock block)) return;
        var pos=entity.getBlockPos();float angle=SignalLogic.getSignalAngle(state);
        float forward=org.mtrbr.logic.SignalInstallation.headForward(ColourLightSignalBlock.mount(state)==ColourLightMount.POST)/16;
        drawModel(block.modelId(),pos,angle,0,forward,light);
        String mount=ColourLightSignalBlock.mount(state).asString2();
        float mountOffset=mount.equals("hanging") ? (block.lenses()==4 ? 8F/16F : block.lenses()==3 ? 3F/16F : 0) : 0;
        boolean lowerConnected=SignalConnections.connected(entity.getLevel(),pos,net.minecraft.core.Direction.DOWN);
        String installation=mount;
        if(mount.equals("post")) {
            if(!lowerConnected) installation+="_bottom";
            if(!SignalConnections.connected(entity.getLevel(),pos,net.minecraft.core.Direction.UP)) installation+="_top";
        }
        drawModel(installation,pos,angle,mountOffset,light);
        var model=ColourLightModels.get(block.modelId());
        for(var active:ColourLightDisplay.lights(model.aspects(),state.getValue(ColourLightSignalBlock.SINGLE_THREE.data),ServerAspectCache.get(pos,false))) {
            var lamp=model.lamps().get(active.index());
            lamp(pos,angle,lamp,active.colour(),false,forward);
            lamp(pos,angle,lamp,active.colour(),true,forward);
        }
    }

    private static Map<String,List<RepeatingSignalModel.Surface>> surfaces(String id) {
        return SURFACES.computeIfAbsent(id,key->{
            var location=new ResourceLocation(ColourLightModels.get(id).model());
            var path=new ResourceLocation(location.getNamespace(),"models/"+location.getPath()+".json");
            try(var reader=Minecraft.getInstance().getResourceManager().openAsReader(path)) {
                var groups=new LinkedHashMap<String,List<RepeatingSignalModel.Surface>>();
                for(var face:RepeatingSignalModel.parse(JsonParser.parseReader(reader).getAsJsonObject(),":block/colour_light/",0))
                    groups.computeIfAbsent(face.texture(),k->new ArrayList<>()).add(face);
                return groups;
            } catch(Exception error) {
                System.err.println("[MTRBR-RENDER] Cannot load colour-light model "+path+": "+error);
                return Map.of();
            }
        });
    }

    public static void drawModel(String id,BlockPos pos,float angle,float yOffset,int light) {
        drawModel(id,pos,angle,yOffset,0,light);
    }
    public static void drawModel(String id,BlockPos pos,float angle,float yOffset,float zOffset,int light) {
        surfaces(id).forEach((texture,faces)->{
            var location=new ResourceLocation(texture);
            MainRenderer.scheduleRender(new Identifier(location.getNamespace(),"textures/"+location.getPath()+".png"),false,QueuedRenderLayer.EXTERIOR,(graphics,camera)->{
                graphics.push();
            graphics.translate(pos.getX()+.5-camera.getXMapped(),pos.getY()+yOffset-camera.getYMapped(),pos.getZ()+.5-camera.getZMapped());
                graphics.rotateYDegrees(-angle);graphics.translate(-.5,0,-.5+zOffset);
                for(var face:faces) {
                    float[] v=face.vertices(),uv=face.uv();
                    IDrawing.drawTexture(graphics,v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7],v[8],v[9],v[10],v[11],
                            uv[2],uv[3],uv[0],uv[1],org.mtr.mapping.holder.Direction.valueOf(face.direction().toUpperCase(Locale.ROOT)),0xFFFFFFFF,light);
                }
                graphics.pop();
            });
        });
    }

    private static void lamp(BlockPos pos,float angle,ColourLightModels.Lamp lamp,String colour,boolean glow,float forward) {
        String texture="textures/block/colour_light/"+(glow?"glow_":"lamp_")+colour+".png";
        MainRenderer.scheduleRender(new Identifier(MTRBR.MOD_ID,texture),false,glow?QueuedRenderLayer.LIGHT_TRANSLUCENT:QueuedRenderLayer.LIGHT,(graphics,camera)->{
            double radians=Math.toRadians(angle);
            if((camera.getXMapped()-pos.getX()-.5)*Math.sin(radians)
                    -(camera.getZMapped()-pos.getZ()-.5)*Math.cos(radians)<=0) return;
            graphics.push();
            graphics.translate(pos.getX()+.5-camera.getXMapped(),pos.getY()-camera.getYMapped(),pos.getZ()+.5-camera.getZMapped());
            graphics.rotateYDegrees(-angle);graphics.translate(-.5,0,-.5+forward);
            float half=lamp.size()*.5F/16,x=lamp.x()/16,y=lamp.y()/16,z=(lamp.z()-.25F)/16;
            IDrawing.drawTexture(graphics,x-half,y+half,z,x+half,y+half,z,x+half,y-half,z,x-half,y-half,z,
                    0,0,1,1,org.mtr.mapping.holder.Direction.NORTH,0xFFFFFFFF,GraphicsHolder.getDefaultLight());
            graphics.pop();
        });
    }

    /** Manual opt-in connectors; the default path adds nothing to existing signs or displays. */
    public static void legacyAttachment(BlockEntity entity,float angle,int light) {
        if(entity.getLevel()==null || !SignalRodMount.adapted(entity.getBlockState())) return;
        var pos=entity.getBlockPos();
        var state=entity.getBlockState();
        if(state.getBlock() instanceof SpeedSignBlock) return;
        else {
            if(state.getBlock() instanceof PositionLightSignalBlock) {
                if(IndicatorMount.isHanging(state)) rodEnds(entity,angle,light,0,16);
            } else {
                boolean led=state.getBlock() instanceof LedIndicatorBlock;
                String rod=led ? "led_rod" : state.getBlock() instanceof RepeatingSignalBlock ? "repeater_rod" : "display_rod";
                if(!SignalConnections.connected(entity.getLevel(),pos,net.minecraft.core.Direction.DOWN)) rod+="_bottom";
                drawModel(rod,pos,angle,0,light);
                if(!SignalConnections.connected(entity.getLevel(),pos,net.minecraft.core.Direction.UP))
                    drawModel("rod_top",pos,angle,0,led?5.5F/16:-5.5F/16,light);
            }
            return;
        }
    }

    public static void rodEnds(BlockEntity entity,float angle,int light,float start,float end) {
        if(entity.getLevel()==null) return;
        var pos=entity.getBlockPos();
        if(!SignalConnections.connected(entity.getLevel(),pos,net.minecraft.core.Direction.UP))
            drawModel("rod_top",pos,angle,(end-16)/16,light);
        if(!(entity.getBlockState().getBlock() instanceof ColourLightSignalBlock) && entity.getLevel().getBlockState(pos.below()).isFaceSturdy(entity.getLevel(),pos.below(),net.minecraft.core.Direction.UP))
            drawModel("rod_bottom",pos,angle,start/16,light);
    }
}
