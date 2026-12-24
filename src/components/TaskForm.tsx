import { useId, useRef, useState, type RefObject, type SubmitEvent } from "react";
import {
  MAX_TITLE_LENGTH,
  titleLength,
  validateTitle,
  type TitleError,
  type ValidTitle,
} from "../domain/title";

const ERROR_MESSAGES: Readonly<Record<TitleError, string>> = {
  empty: "Task title cannot be empty.",
  "too-long": `Task title must be ${MAX_TITLE_LENGTH.toString()} characters or fewer.`,
};

interface Props {
  onAdd: (title: ValidTitle) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
}

/**
 * Title input with a live character counter; validates titles and submits new tasks.
 * @spec US1, FR-001, FR-002, FR-003, FR-013 (Tasks T048, T087)
 */
export function TaskForm({ onAdd, inputRef }: Props) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<TitleError | null>(null);
  const ownRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? ownRef;
  const counterId = useId();
  const errorId = useId();
  const length = titleLength(value.trim());

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const result = validateTitle(value);
    if (result.ok) {
      onAdd(result.title);
      setValue("");
    } else {
      setError(result.error);
    }
    ref.current?.focus();
  }

  return (
    <form aria-label="Add task" className="task-form" onSubmit={handleSubmit} noValidate>
      <input
        ref={ref}
        type="text"
        aria-label="Task title"
        placeholder="What needs to be done?"
        value={value}
        aria-invalid={error !== null}
        aria-describedby={error === null ? counterId : `${errorId} ${counterId}`}
        onChange={(event) => {
          setValue(event.target.value);
          setError(null);
        }}
      />
      <button type="submit" className="primary">
        Add
      </button>
      <div className="form-meta">
        <span>
          {error !== null && (
            <span role="alert" id={errorId} className="error">
              {ERROR_MESSAGES[error]}
            </span>
          )}
        </span>
        <span id={counterId} className="counter" data-over-limit={length > MAX_TITLE_LENGTH}>
          {length}/{MAX_TITLE_LENGTH}
        </span>
      </div>
    </form>
  );
}
