import { useEffect, useRef, useState } from 'react';

type iProps = {
  name: string;
  hoverText?: string;
  className: string;
  data: { [key: string]: any }[];
  searchWithKey: string;
  displayValueWithKey: string;
  placeholder?: string;
  tabIndex?: number;
  onSelectOption?: (a: string) => void;
  required?: boolean;
  disabled?: boolean;
  value?: string;
};

function Typeahead(props: iProps) {
  const {
    name,
    hoverText,
    data,
    searchWithKey,
    displayValueWithKey,
    placeholder,
    className,
    tabIndex,
    onSelectOption,
    required,
    disabled,
    value,
  } = props;

  const [dataArray, setDataArray] = useState([...data]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [downArrowPressCount, setDownArrowPressCount] = useState(0);
  const [selectedValue, setSelectedValue] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setDataArray([...data]);
  }, [data]);

  useEffect(() => {
    if (value !== undefined) setSelectedValue(value);
  }, [value]);

  function onInputTextChange(e: any) {
    const value = e.target.value;
    if (value === '') {
      onSelectOption?.('');
    }
    setSelectedValue(value);

    const filtered = data.filter((item: any) => item[searchWithKey]?.toUpperCase().includes(value.toUpperCase()));
    setDataArray([...filtered]);
    if (!showDropdown) setShowDropdown(true);
  }

  function onItemClick(e: React.SyntheticEvent<HTMLButtonElement>) {
    const value = (e.target as HTMLButtonElement).textContent || '';
    setSelectedValue(value);
    onSelectOption?.(value);

    if (inputRef.current) inputRef.current.value = value;

    const filtered = data.filter((item: any) => item[searchWithKey]?.toUpperCase().startsWith(value.toUpperCase()));
    setDataArray([...filtered]);
  }

  function onClearTextClick() {
    if (inputRef.current) inputRef.current.value = '';
    setSelectedValue('');
    onSelectOption?.('');
    setDataArray([...data]);
  }

  function onInputBlur(e: any) {
    setShowDropdown(false);
    if (e.target.value !== selectedValue) {
      e.target.value = '';
      setSelectedValue('');
      onSelectOption?.('');
    }
  }

  function onKeyDown(e: any) {
    switch (e.key) {
      case 'ArrowDown':
        {
          if (downArrowPressCount < (dropdownRef.current?.children.length || 0) && dropdownRef.current) {
            if (downArrowPressCount !== 0) {
              dropdownRef.current?.children[downArrowPressCount - 1].classList.remove('bg-orgBlue');
              dropdownRef.current?.children[downArrowPressCount - 1].classList.remove('text-white');
            }

            dropdownRef.current?.children[downArrowPressCount].classList.add('bg-orgBlue');
            dropdownRef.current?.children[downArrowPressCount].classList.add('text-white');
            const dropdown_y_h = dropdownRef.current.getBoundingClientRect().y + dropdownRef.current.getBoundingClientRect().height;
            const button_y_h =
              dropdownRef.current.children[downArrowPressCount].getBoundingClientRect().y +
              dropdownRef.current.children[downArrowPressCount].getBoundingClientRect().height;
            const buttonHeight = dropdownRef.current?.children[downArrowPressCount].clientHeight;
            if (button_y_h > dropdown_y_h) {
              dropdownRef.current?.scrollBy(0, buttonHeight);
            }
            setDownArrowPressCount(downArrowPressCount + 1);
          }
        }
        break;
      case 'ArrowUp':
        if (downArrowPressCount > 1 && dropdownRef.current) {
          if (downArrowPressCount > 1) {
            dropdownRef.current?.children[downArrowPressCount - 1].classList.remove('bg-orgBlue');
            dropdownRef.current?.children[downArrowPressCount - 1].classList.remove('text-white');
            dropdownRef.current?.children[downArrowPressCount - 2].classList.add('bg-orgBlue');
            dropdownRef.current?.children[downArrowPressCount - 2].classList.add('text-white');
            const dropdown_y = dropdownRef.current?.getBoundingClientRect().y;
            const button_y = dropdownRef.current?.children[downArrowPressCount - 2].getBoundingClientRect().y;
            const buttonHeight = dropdownRef.current?.children[downArrowPressCount - 2].clientHeight;
            if (button_y < dropdown_y) {
              dropdownRef.current?.scrollBy(0, 0 - buttonHeight);
            }
          }
          setDownArrowPressCount(downArrowPressCount - 1);
        }
        break;
      case 'Enter':
        if (downArrowPressCount > 0) {
          const selectedItem = dataArray[downArrowPressCount - 1][displayValueWithKey];
          setSelectedValue(selectedItem);
          onSelectOption?.(selectedItem);
          if (inputRef.current) inputRef.current.value = selectedItem;
          setDownArrowPressCount(0);
          const filtered = data.filter((item: any) => item[searchWithKey]?.toUpperCase().startsWith(selectedItem.toUpperCase()));
          setDataArray([...filtered]);
        }
        setTimeout(() => {
          if (showDropdown) {
            setShowDropdown(false);
          }
        }, 50);
        break;
    }
  }

  useEffect(() => {
    setDataArray([...data]);
  }, [data]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, [disabled]);

  return (
    <div
      className={`relative`}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          setShowDropdown(false);
        }
      }}
    >
      <input
        name={name || 'typeahead'}
        title={hoverText}
        className={`w-full pr-7 ${className}`}
        type="text"
        ref={inputRef}
        autoComplete={'off'}
        value={selectedValue}
        placeholder={placeholder || 'Search'}
        tabIndex={tabIndex}
        onChange={onInputTextChange}
        onClick={() => setShowDropdown(true)}
        onBlur={onInputBlur}
        required={required || false}
        disabled={disabled || false}
        onKeyDown={(e) => onKeyDown(e)}
      />
      <div className="absolute right-[2%] top-[50%] -translate-y-1/2 flex items-center">
        {!showDropdown ? (
          // <svg xmlns="http://www.w3.org/2000/svg" width="9" height="24" viewBox="0 0 24 24">
          //   <path fill="currentcolor" d="M0 7.33l2.829-2.83 9.175 9.339 9.167-9.339 2.829 2.83-11.996 12.17z" />
          // </svg>
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            onClick={() => {
              inputRef.current?.click();
            }}
          >
            <path
              fill="currentcolor"
              opacity={0.5}
              d="m15.97 17.031c-1.479 1.238-3.384 1.985-5.461 1.985-4.697 0-8.509-3.812-8.509-8.508s3.812-8.508 8.509-8.508c4.695 0 8.508 3.812 8.508 8.508 0 2.078-.747 3.984-1.985 5.461l4.749 4.75c.146.146.219.338.219.531 0 .587-.537.75-.75.75-.192 0-.384-.073-.531-.22zm-5.461-13.53c-3.868 0-7.007 3.14-7.007 7.007s3.139 7.007 7.007 7.007c3.866 0 7.007-3.14 7.007-7.007s-3.141-7.007-7.007-7.007z"
            />
          </svg>
        ) : (
          <button onMouseDown={onClearTextClick}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-6" viewBox="0 0 24 24">
              <path
                fill="currentcolor"
                d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm4.597 17.954l-4.591-4.55-4.555 4.596-1.405-1.405 4.547-4.592-4.593-4.552 1.405-1.405 4.588 4.543 4.545-4.589 1.416 1.403-4.546 4.587 4.592 4.548-1.403 1.416z"
              />
            </svg>
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          className={`absolute z-10 mt-1 w-full max-h-[200px] flex flex-col border overflow-auto bg-white  shadow-[0px_0px_8px_rgba(100,100,100,0.7)] dark:text-white dark:bg-slate-800`}
          ref={dropdownRef}
          test-id="typeahead-dropdown-list"
        >
          {dataArray.map((item, i) => (
            <button ref={buttonRef} className="pl-2 w-full text-left hover:text-white hover:bg-orgBlue" key={i} onMouseDown={onItemClick}>
              {item[displayValueWithKey]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Typeahead;
