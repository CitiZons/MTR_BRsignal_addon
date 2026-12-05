package org.mtrbr.logic;

import java.util.List;

/** Display projection only. It never changes the server's movement authority. */
public final class ColourLightDisplay {
    public record Light(int index,String colour) {}
    private ColourLightDisplay() {}
    public static List<Light> lights(int lenses,boolean singleThreeColour,Integer serverAspect) {
        int aspect=serverAspect==null || serverAspect<0 || serverAspect>3 ? 1 : serverAspect;
        if(lenses==1) return List.of(new Light(0,aspect==1?"red":(aspect==2 || aspect==3) && singleThreeColour?"yellow":"green"));
        if(lenses==2) return List.of(new Light(aspect==1?0:1,aspect==1?"red":"green"));
        if(lenses==3) return List.of(new Light(aspect==1?0:aspect==2 || aspect==3?1:2,aspect==1?"red":aspect==2 || aspect==3?"yellow":"green"));
        if(lenses==4) return switch(aspect) {
            case 1 -> List.of(new Light(0,"red"));
            case 2 -> List.of(new Light(1,"yellow"));
            case 3 -> List.of(new Light(1,"yellow"),new Light(3,"yellow"));
            default -> List.of(new Light(2,"green"));
        };
        throw new IllegalArgumentException("Unsupported lens count: "+lenses);
    }
}
