import { useEffect, useMemo, useLayoutEffect, useRef, useState, KeyboardEvent } from 'react';

type propsType<T = { [key: string]: any }> = {
  name?: string;
  hoverText?: string;
  className?: string;
  data: T[];
  optionLabelKey: keyof T;
  optionValueKey: keyof T;
  tabIndex?: number;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  onSelectOptionChange?: (selectedOption: T) => void;
  labelConverter?: (actualLabelName: string) => string;
  extraProperties?: { [key: string]: any };
};

export function Dropdown<T = { [key: string]: any }>(props: propsType<T>) {
  const {
    name,
    hoverText,
    className,
    data,
    optionLabelKey,
    optionValueKey,
    tabIndex,
    placeholder,
    value,
    onSelectOptionChange,
    disabled,
    labelConverter,
    extraProperties,
  } = props;
  const [openDropdown, setOpenDropdown] = useState(false);
  const [hasBottomGap, setHasBottomGap] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [optionsHeight, setOptionsHeight] = useState<number[]>([]);

  const text = data?.[0]?.[optionLabelKey]?.toString() || '';

  const defaultOptionIndex = useMemo(() => {
    if (value) {
      for (let j = 0; j < data.length; j += 1) {
        if (data[j][optionValueKey]?.toString().toUpperCase() === value.toString().toUpperCase()) {
          return j;
        }
      }
    }
    return -1;
  }, [data, value]);

  const selectedText = defaultOptionIndex == -1 ? '' : data[defaultOptionIndex][optionLabelKey]?.toString() || '';

  const [selectedValue, setSelectedValue] = useState<{ text: string; index: number }>(() => {
    if (value)
      return {
        text: selectedText,
        index: defaultOptionIndex,
      };
    if (placeholder) return { text: '', index: -1 };
    return text ? { text: text, index: 0 } : { text: '', index: -1 };
  });

  const [navigatedOption, setNavigatedOption] = useState<{ text: string; index: number }>(() => {
    if (value)
      return {
        text: selectedText,
        index: defaultOptionIndex,
      };
    if (placeholder) return { text: '', index: -1 };
    return text ? { text: text, index: 0 } : { text: '', index: -1 };
  });

  function closeDropdown() {
    // if (selectedValue.index >= 0) onSelectOptionChange?.(data[selectedValue.index]);

    if (openDropdown) {
      if (selectedValue.index != navigatedOption.index) {
        setNavigatedOption(selectedValue);
      }
      setOpenDropdown(false);
    }
  }

  function onSelectElementClick(e: React.SyntheticEvent<HTMLDivElement>) {
    e.preventDefault();
    if (disabled) return;

    if (openDropdown) {
      if (selectedValue.index != navigatedOption.index) {
        setNavigatedOption(selectedValue);
      }
      setOpenDropdown(false);
    } else setOpenDropdown(true);
  }

  function dropdownPositionSetter() {
    const inputDimensions = inputRef.current?.getBoundingClientRect();
    const dropdownDimensions = dropdownRef.current?.getBoundingClientRect();
    const bottomGap = window.innerHeight - ((inputDimensions?.y || 0) + (inputDimensions?.height || 0));
    setHasBottomGap(bottomGap > (dropdownDimensions?.height || 0) + 30 ? true : false);
  }

  function scrollValuesSetter() {
    if (dropdownRef.current && dropdownRef.current?.children.length != 0) {
      if (optionsHeight.length == 0) {
        const heights = [];
        heights.push(dropdownRef.current?.children[0].getBoundingClientRect().height);
        for (let i = 1; i < dropdownRef.current?.children.length; i += 1) {
          heights[i] = heights[i - 1] + dropdownRef.current?.children[i].getBoundingClientRect().height;
        }
        dropdownRef.current.scrollTo(0, heights?.[selectedValue.index - 1]);
        setOptionsHeight(heights);
      } else {
        dropdownRef.current.scrollTo(0, optionsHeight?.[selectedValue.index - 1]);
      }
    }
  }

  useLayoutEffect(() => {
    if (openDropdown) {
      dropdownPositionSetter();
      scrollValuesSetter();
    }
  }, [openDropdown]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    const currentIndex = navigatedOption.index;
    if (e.key == 'Enter') {
      e.preventDefault();
      if (openDropdown && navigatedOption.index >= 0 && navigatedOption.index != selectedValue.index) {
        !value && setSelectedValue(navigatedOption);
        onSelectOptionChange?.(data[navigatedOption.index]);
      }
      setOpenDropdown(!openDropdown);
    } else if (e.key == 'ArrowUp') {
      e.preventDefault();
      if (openDropdown && currentIndex >= 1) {
        //code for auto scroll up
        if (dropdownRef.current) {
          const dropdown_y = dropdownRef.current?.getBoundingClientRect().y;
          const button_y = dropdownRef.current?.children[currentIndex - 1].getBoundingClientRect().y;
          const buttonHeight = dropdownRef.current?.children[currentIndex - 1].clientHeight;
          if (button_y < dropdown_y) {
            dropdownRef.current?.scrollBy(0, 0 - buttonHeight);
          }
        }
        const prevIndexText = data[currentIndex - 1][optionLabelKey]?.toString() || '';
        const prevIndex = currentIndex - 1;
        // setSelectedValue({ text: data[currentIndex - 1][optionLabelKey], index: currentIndex - 1 });
        setNavigatedOption({ text: prevIndexText, index: prevIndex });
      }
    } else if (e.key == 'ArrowDown') {
      e.preventDefault();
      if (openDropdown && currentIndex <= data.length - 2) {
        // code for auto scroll down
        if (dropdownRef.current) {
          const dropdown_y_h = dropdownRef.current.getBoundingClientRect().y + dropdownRef.current.getBoundingClientRect().height;
          const button_y_h =
            dropdownRef.current.children[currentIndex + 1].getBoundingClientRect().y +
            dropdownRef.current.children[currentIndex + 1].getBoundingClientRect().height;
          const buttonHeight = dropdownRef.current?.children[currentIndex + 1].clientHeight;
          if (button_y_h > dropdown_y_h) {
            dropdownRef.current?.scrollBy(0, buttonHeight);
          }
        }
        const nextIndexText = data[currentIndex + 1][optionLabelKey]?.toString() || '';
        const nextIndex = currentIndex + 1;
        // setSelectedValue({ text: data[currentIndex + 1][optionLabelKey], index: currentIndex + 1 });
        setNavigatedOption({ text: nextIndexText, index: nextIndex });
      }
    } else if (e.key == 'Tab') {
      setOpenDropdown(false);
    }
  }

  function renderOption(optionData: T, i: number) {
    if (!optionData[optionLabelKey]) return null;
    const selectedText = optionData[optionLabelKey]?.toString() || '';
    return (
      <button
        className={`w-full text-left p-1 hover:text-white hover:bg-orgBlue first:rounded-tl first:rounded-tr last:rounded-bl last:rounded-br last:border-none ${
          i == navigatedOption.index ? 'text-white bg-orgBlue' : 'dark:text-white'
        }`}
        key={optionData[optionLabelKey] + ' ' + i}
        tabIndex={-1}
        onMouseDown={(e) => {
          e.stopPropagation();
          if (i != selectedValue.index) {
            if (!value) {
              setSelectedValue({ text: selectedText, index: i });
              setNavigatedOption({ text: selectedText, index: i });
            }
            onSelectOptionChange?.(optionData);
          }
        }}
      >
        {labelConverter ? labelConverter(selectedText) : optionData[optionLabelKey]}
      </button>
    );
  }
  function handleSelectedValueChange() {
    if (value) {
      setSelectedValue({
        text: selectedText,
        index: defaultOptionIndex,
      });
      setNavigatedOption({
        text: selectedText,
        index: defaultOptionIndex,
      });
    } else if (placeholder) {
      setSelectedValue({ text: '', index: -1 });
      setNavigatedOption({ text: '', index: -1 });
    } else {
      setSelectedValue(text ? { text: text, index: 0 } : { text: '', index: -1 });
      setNavigatedOption(text ? { text: text, index: 0 } : { text: '', index: -1 });
    }
  }

  useEffect(() => {
    handleSelectedValueChange();
  }, [data, value]);

  return (
    <div
      className={`relative border ${className}`}
      tabIndex={disabled ? -1 : tabIndex}
      onKeyDown={onKeyDown}
      onClick={onSelectElementClick}
      onBlur={closeDropdown}
    >
      <input
        name={name || 'Select'}
        title={hoverText}
        type="text"
        ref={inputRef}
        autoComplete={'off'}
        className={`py-2 pl-2 pr-6 w-full h-full cursor-pointer select-none outline-inherit rounded-[inherit] ${!disabled && 'bg-inherit'}`}
        placeholder={placeholder || ''}
        readOnly={true}
        disabled={disabled}
        {...extraProperties}
        value={labelConverter ? labelConverter(selectedValue.text) : selectedValue.text}
      />
      <svg
        className="absolute top-[50%] right-2 h-3 w-3 -translate-y-1/2 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <path fill="currentcolor" d="M0 7.33l2.829-2.83 9.175 9.339 9.167-9.339 2.829 2.83-11.996 12.17z" />
      </svg>
      {openDropdown && (
        <>
          <div
            className={`absolute z-10 left-0 ${
              hasBottomGap ? 'top-[100%]' : 'bottom-[100%]'
            } w-full max-h-[10rem] my-2 overflow-y-auto custom-scroll rounded border shadow-md bg-white dark:bg-slate-800`}
            ref={dropdownRef}
          >
            {data?.map(renderOption)}
          </div>
        </>
      )}
    </div>
  );
}
