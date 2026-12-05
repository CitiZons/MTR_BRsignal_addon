package org.mtrbr.data;

import com.google.gson.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/** Common-side dimensions and lamp anchors, shared by collision and rendering. */
public final class ColourLightModels {
    public record Bounds(double x1, double y1, double z1, double x2, double y2, double z2) {
        public Bounds union(Bounds b) {
            return new Bounds(Math.min(x1,b.x1),Math.min(y1,b.y1),Math.min(z1,b.z1),
                    Math.max(x2,b.x2),Math.max(y2,b.y2),Math.max(z2,b.z2));
        }
        public Bounds rotate(double angle) {
            double c=Math.cos(Math.toRadians(angle)),s=Math.sin(Math.toRadians(angle));
            double loX=Double.POSITIVE_INFINITY,loZ=loX,hiX=-loX,hiZ=-loX;
            for(double x:new double[]{x1,x2}) for(double z:new double[]{z1,z2}) {
                double X=8+(x-8)*c+(z-8)*s,Z=8-(x-8)*s+(z-8)*c;
                loX=Math.min(loX,X);hiX=Math.max(hiX,X);loZ=Math.min(loZ,Z);hiZ=Math.max(hiZ,Z);
            }
            return new Bounds(loX,y1,loZ,hiX,y2,hiZ);
        }
        public double collisionHeight() { return Math.min(16,y2-y1); }
    }
    public record Lamp(int index,float x,float y,float z,float size) {}
    public record Model(String id,String model,Bounds bounds,int aspects,List<Lamp> lamps) {}
    private static final Map<String,Model> MODELS=load();
    private ColourLightModels() {}
    public static Model get(String id) {
        Model model=MODELS.get(id);
        if(model==null) throw new IllegalArgumentException("Unknown colour-light model: "+id);
        return model;
    }
    private static Map<String,Model> load() {
        String path="/assets/mtr_brsignal_addon/models/colour_light_signals.json";
        try(var stream=Objects.requireNonNull(ColourLightModels.class.getResourceAsStream(path),path);
            var reader=new InputStreamReader(stream,StandardCharsets.UTF_8)) {
            var root=JsonParser.parseReader(reader).getAsJsonObject();
            var result=new LinkedHashMap<String,Model>();
            for(String section:List.of("heads","supports","mounts")) for(var value:root.getAsJsonArray(section)) {
                var item=value.getAsJsonObject();var a=item.getAsJsonArray("bounds");
                var bounds=new Bounds(a.get(0).getAsDouble(),a.get(1).getAsDouble(),a.get(2).getAsDouble(),
                        a.get(3).getAsDouble(),a.get(4).getAsDouble(),a.get(5).getAsDouble());
                var lamps=new ArrayList<Lamp>();
                if(item.has("lamps")) for(var entry:item.getAsJsonArray("lamps")) {
                    var l=entry.getAsJsonObject();
                    lamps.add(new Lamp(l.get("index").getAsInt(),l.get("x").getAsFloat(),l.get("y").getAsFloat(),l.get("z").getAsFloat(),l.get("size").getAsFloat()));
                }
                String id=item.get("id").getAsString();
                result.put(id,new Model(id,item.get("model").getAsString(),bounds,item.has("aspects")?item.get("aspects").getAsInt():0,List.copyOf(lamps)));
            }
            return Map.copyOf(result);
        } catch(IOException error) { throw new UncheckedIOException(error); }
    }
}
