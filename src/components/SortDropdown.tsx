import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDownAZ, Check, ChevronDown, Clock, Star } from 'lucide-react';
import type { SortOption } from '../types/github';

interface DropdownOption {
  value: SortOption;
  label: string;
}

const SORT_OPTIONS: DropdownOption[] = [
  { value: 'stars', label: 'Stars' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'name', label: 'Name' },
];

const DROPDOWN_OPEN_EVENT = 'devcard:dropdown-open';

interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

function SortOptionIcon({
  option,
  active,
}: {
  option: SortOption;
  active: boolean;
}) {
  if (option === 'stars') {
    return (
      <Star
        size={15}
        strokeWidth={active ? 2.15 : 1.5}
        fill={active ? 'currentColor' : 'none'}
        aria-hidden="true"
      />
    );
  }
  if (option === 'updated') {
    return (
      <Clock
        size={15}
        strokeWidth={active ? 2.15 : 1.5}
        aria-hidden="true"
      />
    );
  }
  return (
    <ArrowDownAZ
      size={15}
      strokeWidth={active ? 2.15 : 1.5}
      aria-hidden="true"
    />
  );
}

export function SortDropdown({ value, onChange }: SortDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      SORT_OPTIONS.findIndex((option) => option.value === value),
    ),
  );

  const instanceId = useId();
  const listboxId = `${instanceId}-listbox`;
  const triggerId = `${instanceId}-trigger`;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selectedOption =
    SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0];

  const updatePlacement = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const estimatedMenuHeight = menuRef.current?.offsetHeight ?? 156;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;

    if (spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow) {
      setOpenUpward(true);
    } else {
      setOpenUpward(false);
    }
  }, []);

  const openMenu = useCallback(
    (initialIndex?: number) => {
      const selectedIdx = SORT_OPTIONS.findIndex((option) => option.value === value);
      setActiveIndex(initialIndex ?? (selectedIdx >= 0 ? selectedIdx : 0));
      updatePlacement();
      setIsOpen(true);
      window.dispatchEvent(
        new CustomEvent(DROPDOWN_OPEN_EVENT, { detail: instanceId }),
      );
    },
    [instanceId, updatePlacement, value],
  );

  const closeMenu = useCallback((returnFocus = false) => {
    setIsOpen(false);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const selectOption = useCallback(
    (option: SortOption) => {
      onChange(option);
      closeMenu(true);
    },
    [closeMenu, onChange],
  );

  useLayoutEffect(() => {
    if (isOpen) {
      updatePlacement();
    }
  }, [isOpen, updatePlacement]);

  useEffect(() => {
    function handleOtherOpen(event: Event) {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail !== instanceId) {
        setIsOpen(false);
      }
    }

    window.addEventListener(DROPDOWN_OPEN_EVENT, handleOtherOpen);
    return () => window.removeEventListener(DROPDOWN_OPEN_EVENT, handleOtherOpen);
  }, [instanceId]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        closeMenu(false);
      }
    }

    function handleWindowChange() {
      updatePlacement();
    }

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleWindowChange);
    window.addEventListener('scroll', handleWindowChange, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleWindowChange);
      window.removeEventListener('scroll', handleWindowChange, true);
    };
  }, [isOpen, closeMenu, updatePlacement]);

  function handleTriggerClick() {
    if (isOpen) {
      closeMenu(false);
    } else {
      openMenu();
    }
  }

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (!isOpen) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openMenu(0);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        openMenu(SORT_OPTIONS.length - 1);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % SORT_OPTIONS.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + SORT_OPTIONS.length) % SORT_OPTIONS.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(SORT_OPTIONS.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectOption(SORT_OPTIONS[activeIndex].value);
    } else if (event.key === 'Tab') {
      closeMenu(false);
    }
  }

  const activeOptionId = `${listboxId}-option-${activeIndex}`;

  return (
    <div className="sort-dropdown" ref={containerRef}>
      <span className="sort-label" id={`${instanceId}-label`}>
        Sort by
      </span>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={`sort-trigger${isOpen ? ' is-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-labelledby={`${instanceId}-label ${triggerId}`}
        aria-activedescendant={isOpen ? activeOptionId : undefined}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="sort-trigger-value">{selectedOption.label}</span>
        <ChevronDown
          size={16}
          strokeWidth={1.85}
          className="sort-chevron"
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={`${instanceId}-label`}
          className={`sort-menu${openUpward ? ' is-upward' : ''}`}
          tabIndex={-1}
        >
          {SORT_OPTIONS.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <div
                key={option.value}
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                className={`sort-option${isSelected ? ' is-selected' : ''}${isActive ? ' is-active' : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => {
                  event.preventDefault();
                }}
                onClick={() => selectOption(option.value)}
              >
                <span className="sort-option-main">
                  <SortOptionIcon option={option.value} active={isSelected} />
                  <span>{option.label}</span>
                </span>
                {isSelected && (
                  <Check
                    size={15}
                    strokeWidth={2.15}
                    className="sort-check"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
