package org.mtrbr.network;

import net.minecraft.resources.ResourceLocation;
import net.minecraftforge.network.NetworkRegistry;
import net.minecraftforge.network.simple.SimpleChannel;
import org.mtrbr.MTRBR;

public final class Network {

	private static final String PROTOCOL_VERSION = "11";

	public static final SimpleChannel CHANNEL = NetworkRegistry.newSimpleChannel(
			ResourceLocation.fromNamespaceAndPath(MTRBR.MOD_ID, "main"),
			() -> PROTOCOL_VERSION,
			PROTOCOL_VERSION::equals,
			PROTOCOL_VERSION::equals
	);

	private static int nextId = 0;

	private Network() {
	}

	public static void init() {
        CHANNEL.registerMessage(nextId++, SensorPacket.class, SensorPacket::encode, SensorPacket::decode, SensorPacket::handle, java.util.Optional.of(net.minecraftforge.network.NetworkDirection.PLAY_TO_SERVER));
        CHANNEL.registerMessage(nextId++, SensorViewPacket.class, SensorViewPacket::encode, SensorViewPacket::decode, SensorViewPacket::handle, java.util.Optional.of(net.minecraftforge.network.NetworkDirection.PLAY_TO_CLIENT));
		CHANNEL.registerMessage(nextId++, SetRouteBindingPacket.class, SetRouteBindingPacket::encode, SetRouteBindingPacket::decode, SetRouteBindingPacket::handle);
		CHANNEL.registerMessage(nextId++, RemoveRouteBindingPacket.class, RemoveRouteBindingPacket::encode, RemoveRouteBindingPacket::decode, RemoveRouteBindingPacket::handle);
		CHANNEL.registerMessage(nextId++, SetNodeBindingPacket.class, SetNodeBindingPacket::encode, SetNodeBindingPacket::decode, SetNodeBindingPacket::handle);
		CHANNEL.registerMessage(nextId++, ToggleNodeBindingDirectionPacket.class, ToggleNodeBindingDirectionPacket::encode, ToggleNodeBindingDirectionPacket::decode, ToggleNodeBindingDirectionPacket::handle);
		CHANNEL.registerMessage(nextId++, BindIndicatorPacket.class, BindIndicatorPacket::encode, BindIndicatorPacket::decode, BindIndicatorPacket::handle);
		CHANNEL.registerMessage(nextId++, UnbindIndicatorPacket.class, UnbindIndicatorPacket::encode, UnbindIndicatorPacket::decode, UnbindIndicatorPacket::handle);
		CHANNEL.registerMessage(nextId++, SetSignalNamePacket.class, SetSignalNamePacket::encode, SetSignalNamePacket::decode, SetSignalNamePacket::handle);
		CHANNEL.registerMessage(nextId++, SyncRouteBindingsPacket.class, SyncRouteBindingsPacket::encode, SyncRouteBindingsPacket::decode, SyncRouteBindingsPacket::handle);
		CHANNEL.registerMessage(nextId++, SyncSignalAspectsPacket.class, SyncSignalAspectsPacket::encode, SyncSignalAspectsPacket::decode, SyncSignalAspectsPacket::handle);
		CHANNEL.registerMessage(nextId++, SyncDispatcherDataPacket.class, SyncDispatcherDataPacket::encode, SyncDispatcherDataPacket::decode, SyncDispatcherDataPacket::handle);
		CHANNEL.registerMessage(nextId++, RequestDispatcherDataPacket.class, RequestDispatcherDataPacket::encode, RequestDispatcherDataPacket::decode, RequestDispatcherDataPacket::handle);
		CHANNEL.registerMessage(nextId++, DispatcherActionPacket.class, DispatcherActionPacket::encode, DispatcherActionPacket::decode, DispatcherActionPacket::handle);
        CHANNEL.registerMessage(nextId++, SetIndicatorMountPacket.class, SetIndicatorMountPacket::encode, SetIndicatorMountPacket::decode, SetIndicatorMountPacket::handle);
		CHANNEL.registerMessage(nextId++, SetSpeedSignPacket.class, SetSpeedSignPacket::encode, SetSpeedSignPacket::decode, SetSpeedSignPacket::handle);
		CHANNEL.registerMessage(nextId++, OpenWebTokenPacket.class, OpenWebTokenPacket::encode, OpenWebTokenPacket::decode,
				OpenWebTokenPacket::handle, java.util.Optional.of(net.minecraftforge.network.NetworkDirection.PLAY_TO_CLIENT));
		CHANNEL.registerMessage(nextId++, SetColourLightConfigurationPacket.class, SetColourLightConfigurationPacket::encode,
				SetColourLightConfigurationPacket::decode, SetColourLightConfigurationPacket::handle,
				java.util.Optional.of(net.minecraftforge.network.NetworkDirection.PLAY_TO_SERVER));
		CHANNEL.registerMessage(nextId++, SetSignalRodPacket.class, SetSignalRodPacket::encode, SetSignalRodPacket::decode,
				SetSignalRodPacket::handle, java.util.Optional.of(net.minecraftforge.network.NetworkDirection.PLAY_TO_SERVER));
        CHANNEL.registerMessage(nextId++, CycleArrowSignPacket.class, CycleArrowSignPacket::encode, CycleArrowSignPacket::decode,
                CycleArrowSignPacket::handle, java.util.Optional.of(net.minecraftforge.network.NetworkDirection.PLAY_TO_SERVER));
	}
}
