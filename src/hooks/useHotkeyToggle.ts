import { createHotkeyHandler } from "@tanstack/react-hotkeys";
import {
	type Dispatch,
	type SetStateAction,
	useCallback,
	useEffect,
	useState,
} from "react";

type UseHotkeyToggleOptions = {
	hotkey?: Parameters<typeof createHotkeyHandler>[0];
	initialValue?: boolean;
	enabled?: boolean;
	preventDefault?: boolean;
};

type UseHotkeyToggleReturn = {
	value: boolean;
	setValue: Dispatch<SetStateAction<boolean>>;
	toggle: () => void;
	turnOn: () => void;
	turnOff: () => void;
};

type UseHotkeyVisibilityOptions = {
	hotkey?: Parameters<typeof createHotkeyHandler>[0];
	selector: string;
	initialHidden?: boolean;
	enabled?: boolean;
	preventDefault?: boolean;
	getElement?: () => HTMLElement | null;
};

/**
 * Reusable boolean toggle powered by a keyboard shortcut.
 * Handy for devtools panels, modals, drawers, and debug UI.
 */
export function useHotkeyToggle({
	hotkey = "Control+Shift+H",
	initialValue = false,
	enabled = true,
	preventDefault = false,
}: UseHotkeyToggleOptions = {}): UseHotkeyToggleReturn {
	const [value, setValue] = useState(initialValue);

	const toggle = useCallback(() => {
		setValue((currentValue) => !currentValue);
	}, []);

	const turnOn = useCallback(() => {
		setValue(true);
	}, []);

	const turnOff = useCallback(() => {
		setValue(false);
	}, []);

	useEffect(() => {
		if (!enabled) {
			return;
		}

		const handleHotkey = createHotkeyHandler(hotkey, (event) => {
			if (event.repeat) {
				return;
			}

			if (preventDefault) {
				event.preventDefault();
			}

			toggle();
		});

		window.addEventListener("keydown", handleHotkey, { capture: true });

		return () => {
			window.removeEventListener("keydown", handleHotkey, { capture: true });
		};
	}, [enabled, hotkey, preventDefault, toggle]);

	return {
		value,
		setValue,
		toggle,
		turnOn,
		turnOff,
	};
}

/**
 * Applies a hotkey-powered visibility toggle to a DOM element.
 * Useful for portal-based UI such as TanStack Devtools.
 */
export function useHotkeyVisibility({
	hotkey = "Control+Shift+H",
	selector,
	initialHidden = true,
	enabled = true,
	preventDefault = false,
	getElement,
}: UseHotkeyVisibilityOptions) {
	const {
		value: isVisible,
		setValue: setVisible,
		toggle,
		turnOn,
		turnOff,
	} = useHotkeyToggle({
		hotkey,
		initialValue: !initialHidden,
		enabled,
		preventDefault,
	});

	useEffect(() => {
		if (!enabled) {
			return;
		}

		let frameId = 0;

		const resolveElement = () =>
			getElement?.() ?? document.querySelector<HTMLElement>(selector);

		const syncVisibility = () => {
			const element = resolveElement();
			if (element) {
				element.hidden = !isVisible;
				return;
			}
			frameId = window.requestAnimationFrame(syncVisibility);
		};

		syncVisibility();

		return () => {
			window.cancelAnimationFrame(frameId);
		};
	}, [enabled, getElement, isVisible, selector]);

	return {
		isVisible,
		setVisible,
		toggle,
		show: turnOn,
		hide: turnOff,
	};
}
