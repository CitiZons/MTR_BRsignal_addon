package org.mtrbr.mixin;

import org.mtr.core.data.Data;
import org.mtr.core.data.SavedRailBase;
import org.mtr.core.data.TransportMode;
import org.mtr.core.path.SidingPathFinder;
import org.mtrbr.server.NativeTrainPathStartRepair;
import org.mtr.libraries.it.unimi.dsi.fastutil.objects.ObjectArrayList;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = SidingPathFinder.class, remap = false)
public abstract class SidingPathFinderStartMixin {
    @Shadow(remap = false) @Final private TransportMode transportMode;
    @Unique private Object mtrbr$originalStart;

    @Inject(method = "<init>(Lorg/mtr/core/data/Data;Lorg/mtr/core/data/SavedRailBase;Lorg/mtr/core/data/SavedRailBase;I)V", at = @At("RETURN"), remap = false)
    private void mtrbr$captureStart(Data data, SavedRailBase<?, ?> start, SavedRailBase<?, ?> end, int stopIndex, CallbackInfo ci) {
        if (transportMode == TransportMode.TRAIN) {
            var tempData = ((PathFinderStartAccess) (Object) this).mtrbr$getTempData();
            if (!tempData.isEmpty()) mtrbr$originalStart = tempData.get(0);
        }
    }

    @Inject(method = "padConnectionDetailsList(Lorg/mtr/libraries/it/unimi/dsi/fastutil/objects/ObjectArrayList;Lorg/mtr/core/data/SavedRailBase;Z)V", at = @At("HEAD"), remap = false)
    private void mtrbr$restoreStart(ObjectArrayList<?> candidate, SavedRailBase<?, ?> savedRail, boolean isEnd, CallbackInfo ci) {
        if (transportMode == TransportMode.TRAIN && !isEnd) NativeTrainPathStartRepair.restore(candidate, mtrbr$originalStart);
    }
}
