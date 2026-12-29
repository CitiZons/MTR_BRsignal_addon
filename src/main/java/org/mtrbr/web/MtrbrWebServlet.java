package org.mtrbr.web;

import org.mtr.libraries.javax.servlet.http.HttpServlet;
import org.mtr.libraries.javax.servlet.http.HttpServletRequest;
import org.mtr.libraries.javax.servlet.http.HttpServletResponse;
import org.mtr.libraries.com.google.gson.JsonObject;
import org.mtr.libraries.com.google.gson.JsonParser;
import org.mtrbr.server.RouteRequestManager.DispatchResult;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public final class MtrbrWebServlet extends HttpServlet {
	@Override
	protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
		secure(response);
		final String path = request.getPathInfo() == null || request.getPathInfo().equals("/") ? "/index.html" : request.getPathInfo();
		if (path.startsWith("/api/")) response.setHeader("Cache-Control", "no-store");
		 switch (path) {
            case "/api/sensors" -> protectedJson(response, token(request), deviceId(request), org.mtrbr.server.SensorManager.published());
			case "/api/topology" -> protectedJson(response, token(request), deviceId(request), WebTopologySnapshot.topologyJson());
			case "/api/state" -> protectedJson(response, token(request), deviceId(request), WebTopologySnapshot.stateJson());
			case "/api/lines" -> protectedJson(response, token(request), deviceId(request), WebTopologySnapshot.linesJson());
			case "/api/session" -> {
				final WebSessionManager.SessionView session = WebTopologySnapshot.session(token(request), deviceId(request));
				send(response, "application/json; charset=UTF-8", "{\"canDispatch\":" + session.canDispatch() + ",\"invalidationReason\":\"" + session.invalidationReason() + "\"}");
			}
			case "/api/contract" -> send(response, "application/json; charset=UTF-8", WebApiContract.json());
			case "/index.html", "/app.css", "/app.js", "/sensors.js" -> sendResource(response, path);
			case "/mtrbr-logo.png" -> sendBinaryResource(response, path, "image/png");
			case "/Terminus-Regular.ttf",
					"/fonts/IBMPlexSans-var.ttf",
					"/fonts/IBMPlexMono-Regular.ttf",
					"/fonts/SarasaSC-Regular.ttf",
					"/fonts/SarasaHC-Regular.ttf",
					"/fonts/SarasaJ-Regular.ttf" -> sendBinaryResource(response, path, "font/ttf");
			default -> response.sendError(HttpServletResponse.SC_NOT_FOUND);
		}
	}

	@Override
	protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
		secure(response);
		response.setHeader("Cache-Control", "no-store");
		final String path = request.getPathInfo();
		if (!"/api/sensors/save".equals(path) && !"/api/lines/preview-nodes".equals(path)
				&& !"/api/lines/save-nodes".equals(path) && !"/api/commands".equals(path)) {
			response.sendError(HttpServletResponse.SC_NOT_FOUND);
			return;
		}
		final JsonObject body;
		try {
			body = JsonParser.parseReader(request.getReader()).getAsJsonObject();
		} catch (RuntimeException exception) {
			send(response, HttpServletResponse.SC_BAD_REQUEST, "application/json; charset=UTF-8", "{\"ok\":false,\"reason\":\"INVALID_REQUEST\"}");
			return;
		}
		if ("/api/sensors/save".equals(request.getPathInfo())) {
            try {
                final JsonObject result = SensorWebService.save(token(request), deviceId(request), body);
                send(response, result.get("ok").getAsBoolean() ? 200 : 400, "application/json; charset=UTF-8", result.toString());
            } catch (RuntimeException e) { send(response, 400, "application/json; charset=UTF-8", "{\"ok\":false,\"reason\":\"INVALID_REQUEST\"}"); }
        } else if ("/api/lines/preview-nodes".equals(request.getPathInfo())) {
			final JsonObject result = DepotPathEditorService.previewNodes(WebTopologySnapshot.server(), token(request), deviceId(request), body);
			send(response, result.get("ok").getAsBoolean() ? HttpServletResponse.SC_OK : HttpServletResponse.SC_CONFLICT, "application/json; charset=UTF-8", result.toString());
		} else if ("/api/lines/save-nodes".equals(request.getPathInfo())) {
			final JsonObject result = DepotPathEditorService.saveNodes(WebTopologySnapshot.server(), token(request), deviceId(request), body);
			send(response, result.get("ok").getAsBoolean() ? HttpServletResponse.SC_OK : HttpServletResponse.SC_CONFLICT, "application/json; charset=UTF-8", result.toString());
		} else if ("/api/commands".equals(request.getPathInfo())) {
			final String action = body.has("action") && body.get("action").isJsonPrimitive() ? body.get("action").getAsString() : "";
			final boolean accepted;
			if ("name_signal".equals(action)) {
				accepted = body.has("signalId") && WebTopologySnapshot.renameSignal(token(request), deviceId(request), body.get("signalId").getAsString(), body.has("name") ? body.get("name").getAsString() : "");
			} else {
				final long vehicleId;
				try {
					vehicleId = body.has("vehicleId") && body.get("vehicleId").isJsonPrimitive() ? Long.parseLong(body.get("vehicleId").getAsString()) : Long.MIN_VALUE;
				} catch (NumberFormatException exception) {
					send(response, HttpServletResponse.SC_BAD_REQUEST, "application/json; charset=UTF-8", "{\"ok\":false,\"reason\":\"INVALID_VEHICLE_ID\"}");
					return;
				}
				if (WebTopologySnapshot.isRouteAction(action)) {
					final String expectedRequestId = body.has("requestId") && body.get("requestId").isJsonPrimitive() ? body.get("requestId").getAsString() : null;
					final DispatchResult result;
					try {
						result = WebTopologySnapshot.dispatchRoute(token(request), deviceId(request), action, vehicleId, expectedRequestId);
					} catch (RuntimeException exception) {
						send(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "application/json; charset=UTF-8", commandJson(new DispatchResult(false, "DISPATCH_ERROR", "")));
						return;
					}
					send(response, commandStatus(result), "application/json; charset=UTF-8", commandJson(result));
					return;
				}
				try {
					accepted = WebTopologySnapshot.dispatch(token(request), deviceId(request), action, vehicleId);
				} catch (WebTopologySnapshot.RemovalInProgressException exception) {
					send(response, HttpServletResponse.SC_CONFLICT, "application/json; charset=UTF-8", "{\"ok\":false,\"reason\":\"REMOVAL_IN_PROGRESS\"}");
					return;
				} catch (RuntimeException exception) {
					send(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "application/json; charset=UTF-8", "{\"ok\":false,\"reason\":\"REMOVAL_ERROR\"}");
					return;
				}
			}
			if (accepted) {
				send(response, "application/json; charset=UTF-8", "{\"ok\":true}");
			} else {
				send(response, HttpServletResponse.SC_FORBIDDEN, "application/json; charset=UTF-8", "{\"ok\":false,\"reason\":\"DISPATCH_REJECTED\"}");
			}
		} else {
			response.sendError(HttpServletResponse.SC_NOT_FOUND);
		}
	}

	static int commandStatus(DispatchResult result) {
		if (result.accepted()) return HttpServletResponse.SC_OK;
		return "DISPATCH_REJECTED".equals(result.reason()) ? HttpServletResponse.SC_FORBIDDEN : HttpServletResponse.SC_CONFLICT;
	}

	static String commandJson(DispatchResult result) {
		final JsonObject body = new JsonObject();
		body.addProperty("ok", result.accepted());
		body.addProperty("reason", result.reason());
		body.addProperty("detail", result.detail());
		return body.toString();
	}

	/** Defence in depth for the private operator console: no framing, no MIME sniffing,
	 * no cross-origin script or style, and no referrer leakage of token URLs. */
	private static void secure(HttpServletResponse response) {
		response.setHeader("X-Content-Type-Options", "nosniff");
		response.setHeader("X-Frame-Options", "DENY");
		response.setHeader("Referrer-Policy", "no-referrer");
		response.setHeader("Content-Security-Policy",
				"default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; "
						+ "img-src 'self' data: https://mc-heads.net; connect-src 'self'; "
						+ "frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'");
	}

	private static String token(HttpServletRequest request) {
		return request.getHeader("X-MTRBR-Token");
	}

	private static String deviceId(HttpServletRequest request) {
		return request.getHeader("X-MTRBR-Device");
	}

    private static void protectedJson(HttpServletResponse response, String token, String deviceId, String body) throws IOException {
        if (!WebTopologySnapshot.session(token, deviceId).canDispatch()) {
            send(response, HttpServletResponse.SC_FORBIDDEN, "application/json; charset=UTF-8", "{\"ok\":false,\"reason\":\"AUTH_REQUIRED\"}");
        } else send(response, "application/json; charset=UTF-8", body);
    }

	private static void sendResource(HttpServletResponse response, String path) throws IOException {
		final String resourcePath = "assets/mtr_brsignal_addon/web" + path;
		try (InputStream stream = MtrbrWebServlet.class.getClassLoader().getResourceAsStream(resourcePath)) {
			if (stream == null) {
				response.sendError(HttpServletResponse.SC_NOT_FOUND);
				return;
			}
			send(response, path.endsWith(".css") ? "text/css; charset=UTF-8" : path.endsWith(".js") ? "application/javascript; charset=UTF-8" : "text/html; charset=UTF-8", new String(stream.readAllBytes(), StandardCharsets.UTF_8));
		}
	}

	private static void sendBinaryResource(HttpServletResponse response, String path, String contentType) throws IOException {
		final String resourcePath = "assets/mtr_brsignal_addon/web" + path;
		try (InputStream stream = MtrbrWebServlet.class.getClassLoader().getResourceAsStream(resourcePath)) {
			if (stream == null) {
				response.sendError(HttpServletResponse.SC_NOT_FOUND);
				return;
			}
			response.setStatus(HttpServletResponse.SC_OK);
			response.setContentType(contentType);
			stream.transferTo(response.getOutputStream());
		}
	}

	private static void send(HttpServletResponse response, String contentType, String body) throws IOException {
		send(response, HttpServletResponse.SC_OK, contentType, body);
	}

	private static void send(HttpServletResponse response, int status, String contentType, String body) throws IOException {
		response.setStatus(status);
		response.setContentType(contentType);
		response.setCharacterEncoding(StandardCharsets.UTF_8.name());
		response.getWriter().write(body);
	}
}
