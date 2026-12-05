package org.mtrbr;

import java.util.*;
import net.minecraft.world.item.*;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.entity.BlockEntityType;
import net.minecraftforge.registries.RegistryObject;
import org.mtrbr.block.*;

public final class ColourLightSignals {
    public static final List<RegistryObject<ColourLightSignalBlock>> HEADS=new ArrayList<>();
    public static final List<RegistryObject<SignalSupportBlock>> SUPPORTS=new ArrayList<>();
    public static final List<RegistryObject<BlockItem>> ITEMS=new ArrayList<>();
    static {
        for(String style:List.of("classic","led")) for(int count=1;count<=4;count++) {
            String id="colour_light_"+style+"_"+count;
            var block=MTRBR.BLOCKS.register(id,()->new ColourLightSignalBlock(id));HEADS.add(block);
            var item=MTRBR.ITEMS.register(id,()->new BlockItem(block.get(),new Item.Properties()));
            if(style.equals("led")) ITEMS.add(item);
        }
        for(String id:List.of("signal_mast_auto","signal_mast","signal_mast_base","signal_mast_cap","signal_mast_short",
                "signal_arm_left","signal_arm_right","signal_wall_bracket","signal_gantry_beam","signal_hanger")) {
            var block=MTRBR.BLOCKS.register(id,()->new SignalSupportBlock(id));SUPPORTS.add(block);
            ITEMS.add(MTRBR.ITEMS.register(id,()->new BlockItem(block.get(),new Item.Properties())));
        }
    }
    public static final RegistryObject<BlockEntityType<ColourLightSignalBlockEntity>> ENTITY=MTRBR.BLOCK_ENTITIES.register("colour_light_signal",
            ()->BlockEntityType.Builder.of(ColourLightSignalBlockEntity::new,HEADS.stream().map(RegistryObject::get).toArray(Block[]::new)).build(null));
    public static final RegistryObject<BlockEntityType<SignalSupportBlockEntity>> SUPPORT_ENTITY=MTRBR.BLOCK_ENTITIES.register("signal_support",
            ()->BlockEntityType.Builder.of(SignalSupportBlockEntity::new,SUPPORTS.stream().map(RegistryObject::get).toArray(Block[]::new)).build(null));
    private ColourLightSignals() {}
    public static void init() {}
}
