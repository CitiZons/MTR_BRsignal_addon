package org.mtrbr.mixin;

import org.mtr.core.path.PathFinder;
import org.mtr.libraries.it.unimi.dsi.fastutil.objects.ObjectArrayList;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Accessor;

@Mixin(value = PathFinder.class, remap = false)
public interface PathFinderStartAccess {
    @Accessor(value = "tempData", remap = false)
    ObjectArrayList<?> mtrbr$getTempData();
}
