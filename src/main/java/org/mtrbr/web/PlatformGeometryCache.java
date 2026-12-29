package org.mtrbr.web;

import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.chunk.LevelChunk;
import net.minecraftforge.common.util.BlockSnapshot;
import net.minecraftforge.event.level.BlockEvent;
import net.minecraftforge.event.level.ChunkEvent;
import org.mtr.mod.block.BlockPlatform;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.IdentityHashMap;
import java.util.Set;

/**
 * Cache of platform blocks observed in loaded chunks.
 *
 * Web topology and diagnostics may query this cache, but must never load a
 * chunk to populate it. Entries survive chunk unload so the web map remains
 * stable while a station is inactive.
 */
public final class PlatformGeometryCache {

	private static final Map<String, Map<Long, Set<Long>>> PLATFORM_BLOCKS = new HashMap<>();
	private static final Map<String, Long> REVISIONS = new HashMap<>();
	private static final Map<ServerLevel, Set<Long>> PENDING = new IdentityHashMap<>();

	private PlatformGeometryCache() {
	}

	public static void onChunkLoad(ChunkEvent.Load event) {
		if (event.getLevel() instanceof ServerLevel level && event.getChunk() instanceof LevelChunk chunk) {
			refresh(level, chunk);
		}
	}

	public static void onBlockPlace(BlockEvent.EntityPlaceEvent event) {
		if (event.getLevel() instanceof ServerLevel level) {
			if (event instanceof BlockEvent.EntityMultiPlaceEvent multi) {
				for (final BlockSnapshot snapshot : multi.getReplacedBlockSnapshots()) queueSnapshot(level, snapshot);
			} else {
				queueSnapshot(level, event.getBlockSnapshot());
			}
		}
	}

	private static void queueSnapshot(ServerLevel level, BlockSnapshot snapshot) {
		synchronized (PLATFORM_BLOCKS) {
			queueRelevant(PENDING, level, snapshot.getPos().asLong(),
					snapshot.getReplacedBlock().getBlock() instanceof BlockPlatform,
					snapshot.getCurrentBlock().getBlock() instanceof BlockPlatform);
		}
	}

	public static void onBlockBreak(BlockEvent.BreakEvent event) {
		if (event.getLevel() instanceof ServerLevel level) {
			synchronized (PLATFORM_BLOCKS) {
				queueRelevant(PENDING, level, event.getPos().asLong(), event.getState().getBlock() instanceof BlockPlatform, false);
			}
		}
	}

	static <K> void queueRelevant(Map<K, Set<Long>> pending, K level, long position, boolean before, boolean after) {
		if (before || after) pending.computeIfAbsent(level, ignored -> new HashSet<>()).add(position);
	}

	/** Read final block states at tick end: placement and break events may be canceled. */
	public static void flush(ServerLevel level) {
		final Set<Long> positions;
		synchronized (PLATFORM_BLOCKS) { positions = PENDING.remove(level); }
		if (positions == null) return;
		for (final long packed : positions) {
			final BlockPos position = BlockPos.of(packed);
			// Never load an inactive chunk; its next load refreshes the whole snapshot.
			if (!level.hasChunkAt(position) || !(level.getChunk(position) instanceof LevelChunk chunk)) continue;
			if (!updateObservedPosition(dimension(level), chunk.getPos().toLong(), packed,
					chunk.getBlockState(position).getBlock() instanceof BlockPlatform)) {
				refresh(level, chunk);
			}
		}
	}

	public static boolean isPlatformAt(ServerLevel level, BlockPos position) {
		final long chunk = ChunkPos.asLong(position.getX() >> 4, position.getZ() >> 4);
		return isObservedPlatform(dimension(level), chunk, position.asLong());
	}

	static boolean isObservedPlatform(String dimension, long chunk, long position) {
		synchronized (PLATFORM_BLOCKS) {
			return PLATFORM_BLOCKS.getOrDefault(dimension, Map.of()).getOrDefault(chunk, Set.of()).contains(position);
		}
	}

	public static long getRevision(ServerLevel level) {
		return getRevision(dimension(level));
	}

	static long getRevision(String dimension) {
		synchronized (PLATFORM_BLOCKS) {
			return REVISIONS.getOrDefault(dimension, 0L);
		}
	}

	/** Returns only already-observed platform blocks inside the supplied world-space box. */
	public static Set<BlockPos> platformBlocksInBounds(ServerLevel level, int minX, int maxX, int minZ, int maxZ) {
		final Set<BlockPos> result = new HashSet<>();
		final int minChunkX = minX >> 4;
		final int maxChunkX = maxX >> 4;
		final int minChunkZ = minZ >> 4;
		final int maxChunkZ = maxZ >> 4;
		synchronized (PLATFORM_BLOCKS) {
			final Map<Long, Set<Long>> byChunk = PLATFORM_BLOCKS.getOrDefault(dimension(level), Map.of());
			for (int chunkX = minChunkX; chunkX <= maxChunkX; chunkX++) {
				for (int chunkZ = minChunkZ; chunkZ <= maxChunkZ; chunkZ++) {
					for (final long packed : byChunk.getOrDefault(ChunkPos.asLong(chunkX, chunkZ), Set.of())) {
						final BlockPos position = BlockPos.of(packed);
						if (position.getX() >= minX && position.getX() <= maxX && position.getZ() >= minZ && position.getZ() <= maxZ) result.add(position);
					}
				}
			}
		}
		return result;
	}

	public static void resetAll() {
		synchronized (PLATFORM_BLOCKS) {
			PLATFORM_BLOCKS.clear();
			REVISIONS.clear();
			PENDING.clear();
		}
	}

	/** Return false only if this loaded chunk has not yet been observed. */
	static boolean updateObservedPosition(String dimension, long chunk, long position, boolean isPlatform) {
		synchronized (PLATFORM_BLOCKS) {
			final Set<Long> platforms = PLATFORM_BLOCKS.getOrDefault(dimension, Map.of()).get(chunk);
			if (platforms == null) return false;
			final boolean changed = isPlatform ? platforms.add(position) : platforms.remove(position);
			if (changed) REVISIONS.merge(dimension, 1L, Long::sum);
			return true;
		}
	}

	private static void refresh(ServerLevel level, LevelChunk chunk) {
		final Set<Long> platforms = new HashSet<>();
		final BlockPos.MutableBlockPos position = new BlockPos.MutableBlockPos();
		final int minX = chunk.getPos().getMinBlockX();
		final int minZ = chunk.getPos().getMinBlockZ();
		for (int x = minX; x < minX + 16; x++) {
			for (int z = minZ; z < minZ + 16; z++) {
				for (int y = level.getMinBuildHeight(); y < level.getMaxBuildHeight(); y++) {
					position.set(x, y, z);
					if (chunk.getBlockState(position).getBlock() instanceof BlockPlatform) {
						platforms.add(position.asLong());
					}
				}
			}
		}

		replaceChunkSnapshot(dimension(level), chunk.getPos().toLong(), platforms);
	}

	static void replaceChunkSnapshot(String dimension, long chunkId, Set<Long> platforms) {
		synchronized (PLATFORM_BLOCKS) {
			final Map<Long, Set<Long>> byChunk = PLATFORM_BLOCKS.computeIfAbsent(dimension, ignored -> new HashMap<>());
			// Sets are private and every read and write holds the same lock.
			final Set<Long> previous = byChunk.put(chunkId, new HashSet<>(platforms));
			if (!platforms.equals(previous)) {
				REVISIONS.merge(dimension, 1L, Long::sum);
			}
		}
	}

	private static String dimension(ServerLevel level) {
		return level.dimension().location().getNamespace() + "/" + level.dimension().location().getPath();
	}
}
