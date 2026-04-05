import { describe, expect, it } from "bun:test";
import { fireEvent, renderHook, waitFor } from "@testing-library/react";
import { useHotkeyToggle, useHotkeyVisibility } from "./useHotkeyToggle";

describe("useHotkeyToggle", () => {
	it("toggles the boolean value when the hotkey is pressed", () => {
		const { result } = renderHook(() =>
			useHotkeyToggle({ hotkey: "Control+Shift+H" }),
		);

		expect(result.current.value).toBe(false);

		fireEvent.keyDown(window, {
			key: "H",
			code: "KeyH",
			ctrlKey: true,
			shiftKey: true,
		});

		expect(result.current.value).toBe(true);

		fireEvent.keyDown(window, {
			key: "H",
			code: "KeyH",
			ctrlKey: true,
			shiftKey: true,
		});

		expect(result.current.value).toBe(false);
	});

	it("ignores repeated keydown events", () => {
		const { result } = renderHook(() => useHotkeyToggle());

		fireEvent.keyDown(window, {
			key: "H",
			code: "KeyH",
			ctrlKey: true,
			shiftKey: true,
			repeat: true,
		});

		expect(result.current.value).toBe(false);
	});
});

describe("useHotkeyVisibility", () => {
	it("syncs the target element hidden state with the hotkey", async () => {
		document.body.innerHTML = '<div data-testid="tanstack_devtools"></div>';
		const target = document.querySelector<HTMLElement>(
			'[data-testid="tanstack_devtools"]',
		);

		expect(target).not.toBeNull();

		renderHook(() =>
			useHotkeyVisibility({
				hotkey: "Control+Shift+H",
				selector: '[data-testid="tanstack_devtools"]',
				initialHidden: true,
			}),
		);

		await waitFor(() => {
			expect(target?.hidden).toBe(true);
		});

		fireEvent.keyDown(window, {
			key: "H",
			code: "KeyH",
			ctrlKey: true,
			shiftKey: true,
		});

		await waitFor(() => {
			expect(target?.hidden).toBe(false);
		});

		fireEvent.keyDown(window, {
			key: "H",
			code: "KeyH",
			ctrlKey: true,
			shiftKey: true,
		});

		await waitFor(() => {
			expect(target?.hidden).toBe(true);
		});
	});
});
