package org.mtrbr.mixin;

import org.mtr.core.data.Siding;
import org.mtrbr.server.NativeSidingDepartureGuard;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/** An ungenerated unlimited train siding must not consume a depot departure. */
@Mixin(Siding.class)
public abstract class SidingDepartureMixin {
    @Inject(method = "addDeparture(J)Z", at = @At("HEAD"), cancellable = true, remap = false)
    private void mtrbr$skipIncompleteUnlimitedSiding(long departure, CallbackInfoReturnable<Boolean> cir) {
        final Siding siding = (Siding) (Object) this;
        final SidingAccess paths = (SidingAccess) (Object) siding;
        if (NativeSidingDepartureGuard.shouldReject(siding, paths.mtrbr$getPathSidingToMainRoute(),
                paths.mtrbr$getPathMainRoute(), paths.mtrbr$getPathMainRouteToSiding())) {
            cir.setReturnValue(false);
        }
    }
}
