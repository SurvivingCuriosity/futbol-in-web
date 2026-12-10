"use client"

import { useTranslations } from "next-intl";
import React from "react";
import Select, { type GroupBase } from "react-select";
import { sharedSelectStyles } from "./sharedStyles";
import Image from "next/image";

export interface OptionType {
  value: string|number;
  label: string;
  imageUrl?: string;
}

export interface CustomSelectProps<T extends OptionType> {
  value?: T;
  onSelect: (selectedOption: T) => void;
  options: T[];
  disabled?: boolean;
  placeholder?: string;
  noOptionsMessage?: string;
  loadingMessage?: string;
  searchable?:boolean;
}

export function CustomSelect<T extends OptionType>(
  props: CustomSelectProps<T>
): React.JSX.Element {
  const t = useTranslations("common.select");
  const {
    value,
    onSelect,
    options,
    disabled = false,
    placeholder = t("placeholder"),
    noOptionsMessage = t("sinResultados"),
    loadingMessage = t("cargando"),
    searchable = false
  } = props;

  const handleSelect = (selectedOption: T | null) => {
    if (selectedOption) {
      onSelect(selectedOption);
    }
  };

  function formatOptionLabel<T extends OptionType>(
    option: T,
  ) {
    return (
      <div style={{ display: "flex", alignItems: "center" }}>
        {option.imageUrl && (
          <Image
            src={option.imageUrl}
            alt={option.label}
            style={{ width: 20, height: 20, marginRight: 8 }}
          />
        )}
        <span>{option.label}</span>
      </div>
    );
  }

  return (
    <Select<T, false, GroupBase<T>>
      value={value}
      placeholder={placeholder}
      options={options}
      onChange={handleSelect}
      isDisabled={disabled}
      styles={sharedSelectStyles}
      isSearchable={searchable}
      isClearable={false}
      noOptionsMessage={() => noOptionsMessage}
      loadingMessage={() => loadingMessage}
      formatOptionLabel={formatOptionLabel}
    />
  );
}