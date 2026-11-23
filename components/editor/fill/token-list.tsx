"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { SearchIcon } from "@/components/icons";
import { Swatch } from "@/components/ui/swatch";
import { toCss } from "@/lib/color";
import { cn } from "@/lib/cn";
import type { ColorToken, TokenGroup } from "@/lib/frame";

type TokenListProps = {
  groups: TokenGroup[];
  /** The token the fill is linked to. */
  linkedId: string | null;
  /** The token being renamed and recoloured. */
  editingId: string | null;
  onChoose: (id: string) => void;
  onEdit: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDoneEditing: () => void;
};

/** The document's colour tokens, searchable by name. */
export function TokenList({ groups, ...rowProps }: TokenListProps) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = groups
    .map((group) => ({
      ...group,
      tokens: group.tokens.filter((t) => t.name.toLowerCase().includes(q)),
    }))
    .filter((group) => group.tokens.length > 0);

  const onSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // The first Escape clears the search; the next one closes the popover.
    if (e.key === "Escape" && query) {
      e.stopPropagation();
      setQuery("");
    }
  };

  return (
    <div className="border-t border-line">
      <label className="flex h-[35px] items-center gap-[6px] border-b border-line px-4 text-muted transition-colors duration-150 focus-within:text-fg">
        <SearchIcon className="-ml-[2px] shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onSearchKeyDown}
          placeholder="Search..."
          aria-label="Search tokens"
          autoComplete="off"
          spellCheck={false}
          className="h-full min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
        />
      </label>
      <div className="px-[11px] pt-[13px] pb-[11px]">
        {visible.length === 0 ? (
          <p className="px-px leading-[27px] text-muted">No tokens match “{query.trim()}”</p>
        ) : (
          visible.map((group) => <Group key={group.id} group={group} {...rowProps} />)
        )}
      </div>
    </div>
  );
}

function Group({
  group,
  linkedId,
  editingId,
  onChoose,
  onEdit,
  onRename,
  onDoneEditing,
}: Omit<TokenListProps, "groups"> & { group: TokenGroup }) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="not-first:mt-3">
      <p id={labelId} className="px-px text-[11px] leading-[14px] text-soft">
        {group.name}
      </p>
      <ul className="mt-[6px] flex flex-col gap-[3px]">
        {group.tokens.map((token) =>
          token.id === editingId ? (
            <EditingRow key={token.id} token={token} onRename={onRename} onDone={onDoneEditing} />
          ) : (
            <TokenRow
              key={token.id}
              token={token}
              linked={token.id === linkedId}
              onChoose={onChoose}
              onEdit={onEdit}
            />
          ),
        )}
      </ul>
    </div>
  );
}

function TokenRow({
  token,
  linked,
  onChoose,
  onEdit,
}: {
  token: ColorToken;
  linked: boolean;
  onChoose: (id: string) => void;
  onEdit: (id: string) => void;
}) {
  return (
    <li
      className={cn(
        "flex h-[27px] items-center rounded-[6px] transition-colors duration-150",
        linked ? "bg-hover" : "hover:bg-field",
      )}
    >
      <button
        type="button"
        data-token-id={token.id}
        onClick={() => onChoose(token.id)}
        aria-current={linked || undefined}
        className="flex h-full min-w-0 flex-1 items-center gap-2 rounded-[6px] pl-[7px] text-left focus-visible:outline-offset-0"
      >
        <Swatch background={toCss(token.color)} className="size-[13px] rounded-[3px]" />
        <span className="truncate">{token.name}</span>
      </button>
      {linked && (
        <button
          type="button"
          onClick={() => onEdit(token.id)}
          aria-label={`Edit ${token.name}`}
          title="Rename and recolour this token"
          className="h-full shrink-0 rounded-[6px] px-[7px] transition-colors duration-150 hover:text-white focus-visible:outline-offset-0"
        >
          Edit
        </button>
      )}
    </li>
  );
}

/** While a token is being edited the picker recolours it, and its name can be changed here. */
function EditingRow({
  token,
  onRename,
  onDone,
}: {
  token: ColorToken;
  onRename: (id: string, name: string) => void;
  onDone: () => void;
}) {
  const [name, setName] = useState(token.name);
  const cancelled = useRef(false);

  const commit = () => {
    const next = name.trim();
    if (!cancelled.current && next) onRename(token.id, next);
  };

  // The row turns back into a button; keyboard focus goes with it.
  const done = () => {
    onDone();
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>(`[data-token-id="${CSS.escape(token.id)}"]`)?.focus(),
    );
  };

  return (
    <li className="flex h-[27px] items-center gap-2 rounded-[6px] bg-hover pl-[7px] shadow-[inset_0_0_0_1px_var(--color-accent)]">
      <Swatch background={toCss(token.color)} className="size-[13px] rounded-[3px]" />
      <input
        autoFocus
        value={name}
        aria-label="Token name"
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => setName(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            commit();
            done();
          } else if (e.key === "Escape") {
            e.stopPropagation();
            cancelled.current = true;
            done();
          }
        }}
        className="h-full min-w-0 flex-1 bg-transparent outline-none"
      />
      <button
        type="button"
        onClick={() => {
          commit();
          done();
        }}
        className="h-full shrink-0 rounded-[6px] px-[7px] transition-colors duration-150 hover:text-white focus-visible:outline-offset-0"
      >
        Done
      </button>
    </li>
  );
}
