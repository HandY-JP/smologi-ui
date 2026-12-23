export declare function ChoiceChips<T extends string>({ ariaLabel, value, options, onChange, disabled, }: {
    ariaLabel: string;
    value: T;
    options: readonly {
        value: T;
        label: string;
    }[];
    onChange: (value: T) => void;
    disabled?: boolean;
}): import("react").JSX.Element;
//# sourceMappingURL=ChoiceChips.d.ts.map