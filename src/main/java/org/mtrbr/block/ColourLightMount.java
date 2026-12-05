package org.mtrbr.block;

import org.mtr.mapping.holder.StringIdentifiable;

public enum ColourLightMount implements StringIdentifiable {
    FLOOR,POST,WALL,LEFT,RIGHT,HANGING,GANTRY;
    @Override public String asString2() { return name().toLowerCase(java.util.Locale.ROOT); }
    @Override public String getSerializedName() { return asString2(); }
}
