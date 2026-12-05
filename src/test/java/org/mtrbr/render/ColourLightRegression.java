package org.mtrbr.render;

import com.google.gson.*;
import java.nio.file.*;
import java.util.*;
import org.mtrbr.data.ColourLightModels;
import org.mtrbr.logic.ColourLightDisplay;

/** Production display mapping and authored geometry; runs without client classes. */
public final class ColourLightRegression {
    private static void check(boolean value,String message) { if(!value) throw new AssertionError(message); }
    private static void near(double actual,double expected) { check(Math.abs(actual-expected)<1e-6,actual+" != "+expected); }
    private static String colour(int count,boolean three,Integer aspect) { return ColourLightDisplay.lights(count,three,aspect).get(0).colour(); }
    public static void main(String[] args) throws Exception {
        check(org.mtrbr.logic.SignalInstallation.mastPart(false,false).equals("single"),"Standalone mast");
        check(org.mtrbr.logic.SignalInstallation.mastPart(true,false).equals("bottom"),"Mast bottom");
        check(org.mtrbr.logic.SignalInstallation.mastPart(true,true).equals("middle"),"Mast middle");
        check(org.mtrbr.logic.SignalInstallation.mastPart(false,true).equals("top"),"Mast top after removing upper neighbour");
        for(int rotation=0;rotation<16;rotation++) {
            check(org.mtrbr.logic.SignalInstallation.rotation(rotation,true)%4==0,"Brackets have four headings");
            check(org.mtrbr.logic.SignalInstallation.rotation(rotation,false)==rotation,"Masts retain sixteen headings");
        }
        for(int combination=0;combination<4;combination++)
            check(org.mtrbr.logic.SignalInstallation.nextArrowCombination(combination%2==1,combination>=2)==(combination+1)%4,"Four arrow combinations and wrap");
        near(org.mtrbr.logic.SignalInstallation.headForward(true),-6);
        near(org.mtrbr.logic.SignalInstallation.headForward(false),0);
        for(int count=1;count<=4;count++) for(boolean three:new boolean[]{false,true}) {
            for(Integer missing:new Integer[]{null,-1,4,99}) check(colour(count,three,missing).equals("red"),"Missing/invalid state must be red");
            check(colour(count,three,0).equals("green"),"Clear");
            check(colour(count,three,1).equals("red"),"Stop");
        }
        check(colour(1,false,2).equals("green"),"Single RG follows two-aspect display");
        check(colour(1,true,2).equals("yellow"),"Single RYG");
        check(colour(1,true,3).equals("yellow"),"Single aperture restricts double yellow to yellow");
        check(colour(3,true,3).equals("yellow"),"Three-aspect restricts double yellow to yellow");
        var doubleYellow=ColourLightDisplay.lights(4,true,3);
        check(doubleYellow.size()==2 && doubleYellow.get(0).index()==1 && doubleYellow.get(1).index()==3,"Separate yellow apertures");
        for(var lamp:doubleYellow) check(lamp.colour().equals("yellow"),"Double yellow colour");
        Path assets=Path.of("src/main/resources/assets/mtr_brsignal_addon");
        var manifest=JsonParser.parseString(Files.readString(assets.resolve("models/colour_light_signals.json"))).getAsJsonObject();
        int models=0;
        for(String family:List.of("heads","supports","mounts")) for(var entry:manifest.getAsJsonArray(family)) {
            var value=entry.getAsJsonObject();String id=value.get("id").getAsString();
            var spec=ColourLightModels.get(id);var b=spec.bounds();
            String model=spec.model().split(":",2)[1];
            var json=JsonParser.parseString(Files.readString(assets.resolve("models/"+model+".json"))).getAsJsonObject();
            var surfaces=RepeatingSignalModel.parse(json,":block/colour_light/",0);
            check(!surfaces.isEmpty(),"Renderable "+id);
            for(var face:surfaces) for(float coordinate:face.vertices()) near(coordinate*64,Math.rint(coordinate*64));
            near(b.collisionHeight(),Math.min(16,b.y2()-b.y1()));
            if(family.equals("heads")) {
                check(b.x2()-b.x1()<=16 && b.z2()-b.z1()<=16 && b.y2()<=24,"Head envelope");
                for(String mount:List.of("floor","post","wall","left","right","hanging","gantry")) {
                    var assembly=b.union(ColourLightModels.get(mount).bounds());
                    for(int turn=0;turn<16;turn++) {
                        var rotated=assembly.rotate(-turn*22.5);
                        double loX=Double.POSITIVE_INFINITY,hiX=-loX,loZ=loX,hiZ=-loX;
                        double c=Math.cos(Math.toRadians(-turn*22.5)),s=Math.sin(Math.toRadians(-turn*22.5));
                        for(double x:new double[]{assembly.x1(),assembly.x2()}) for(double z:new double[]{assembly.z1(),assembly.z2()}) {
                            double X=8+(x-8)*c+(z-8)*s,Z=8-(x-8)*s+(z-8)*c;
                            loX=Math.min(loX,X);hiX=Math.max(hiX,X);loZ=Math.min(loZ,Z);hiZ=Math.max(hiZ,Z);
                        }
                        near(rotated.x1(),loX);near(rotated.x2(),hiX);near(rotated.z1(),loZ);near(rotated.z2(),hiZ);
                        near(rotated.collisionHeight(),Math.min(16,assembly.y2()-assembly.y1()));
                    }
                }
                check(spec.lamps().size()==spec.aspects(),"Lamp geometry count");
            }
            models++;
        }
        var canonical=ColourLightModels.get("colour_light_led_4").bounds();
        check(canonical.z2()+org.mtrbr.logic.SignalInstallation.headForward(true)<6,"Translated rear clears front face of mast");
        System.out.println("Colour light regression: display modes, fail-red, double yellow, "+models+" production models, exact grid and 16-way collision bounds passed");
    }
}
