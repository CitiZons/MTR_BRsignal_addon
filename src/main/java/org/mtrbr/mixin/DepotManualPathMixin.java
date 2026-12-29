package org.mtrbr.mixin;

import org.mtr.core.data.Depot;
import org.mtrbr.web.DepotPathEditorService;
import org.mtrbr.server.NativeDepotGenerationStatus;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.ModifyArgs;
import org.spongepowered.asm.mixin.injection.invoke.arg.Args;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** Applies a persisted editor path without replacing MTR's depot generation flow. */
@Mixin(Depot.class)
public abstract class DepotManualPathMixin {
	@Inject(method = "init", at = @At("TAIL"), remap = false)
	private void mtrbr$restoreManualPathAfterLoad(CallbackInfo callbackInfo) {
		DepotPathEditorService.restorePersistedPath((Depot) (Object) this, "LOAD");
	}

	// Intercept only the final status update, before the native completion callback
	// publishes it. The native schedule rebuild and manual-path restoration still run.
	@ModifyArgs(method = "finishGeneratingPath(J)V", at = @At(value = "INVOKE",
			target = "Lorg/mtr/core/data/Depot;updateGenerationStatus(Lorg/mtr/core/data/Depot$GeneratedStatus;JJLjava/lang/String;)V"), remap = false)
	private void mtrbr$reportSidingFailure(Args args) {
		final Depot.GeneratedStatus original = args.get(0);
		final Depot.GeneratedStatus corrected = NativeDepotGenerationStatus.completedStatus((Depot) (Object) this, original);
		if (corrected != original) {
			args.set(0, corrected);
			args.set(3, "Path generation complete with failed sidings for %s");
		}
	}

	@Redirect(method = "finishGeneratingPath", at = @At(value = "INVOKE", target = "Lorg/mtr/core/data/Depot;generatePlatformDirectionsAndWriteDeparturesToSidings()V"), remap = false)
	private void mtrbr$applyManualPathBeforeSidingGeneration(Depot depot) {
		DepotPathEditorService.restorePersistedPath(depot, "PANEL_REFRESH");
		depot.generatePlatformDirectionsAndWriteDeparturesToSidings();
	}
}
