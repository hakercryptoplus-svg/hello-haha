import { useReducer, useCallback } from "react";
import "@/App.css";

// Calculator reducer for handling state
const calculatorReducer = (state, action) => {
  switch (action.type) {
    case "ADD_DIGIT":
      if (state.overwrite) {
        return {
          ...state,
          currentOperand: action.digit,
          overwrite: false,
        };
      }
      if (action.digit === "0" && state.currentOperand === "0") return state;
      if (action.digit === "." && state.currentOperand?.includes(".")) return state;
      return {
        ...state,
        currentOperand: `${state.currentOperand || ""}${action.digit}`,
      };

    case "CHOOSE_OPERATION":
      if (state.currentOperand == null && state.previousOperand == null) {
        return state;
      }
      if (state.currentOperand == null) {
        return {
          ...state,
          operation: action.operation,
        };
      }
      if (state.previousOperand == null) {
        return {
          ...state,
          operation: action.operation,
          previousOperand: state.currentOperand,
          currentOperand: null,
        };
      }
      return {
        ...state,
        previousOperand: evaluate(state),
        operation: action.operation,
        currentOperand: null,
      };

    case "CLEAR":
      return {
        currentOperand: null,
        previousOperand: null,
        operation: null,
        overwrite: false,
      };

    case "DELETE_DIGIT":
      if (state.overwrite) {
        return {
          ...state,
          overwrite: false,
          currentOperand: null,
        };
      }
      if (state.currentOperand == null) return state;
      if (state.currentOperand.length === 1) {
        return { ...state, currentOperand: null };
      }
      return {
        ...state,
        currentOperand: state.currentOperand.slice(0, -1),
      };

    case "EVALUATE":
      if (
        state.operation == null ||
        state.currentOperand == null ||
        state.previousOperand == null
      ) {
        return state;
      }
      return {
        ...state,
        overwrite: true,
        previousOperand: null,
        operation: null,
        currentOperand: evaluate(state),
      };

    case "TOGGLE_SIGN":
      if (state.currentOperand == null) return state;
      return {
        ...state,
        currentOperand: String(parseFloat(state.currentOperand) * -1),
      };

    case "PERCENTAGE":
      if (state.currentOperand == null) return state;
      return {
        ...state,
        currentOperand: String(parseFloat(state.currentOperand) / 100),
      };

    default:
      return state;
  }
};

// Evaluate calculation
const evaluate = ({ currentOperand, previousOperand, operation }) => {
  const prev = parseFloat(previousOperand);
  const current = parseFloat(currentOperand);
  if (isNaN(prev) || isNaN(current)) return "";
  let computation = "";
  switch (operation) {
    case "+":
      computation = prev + current;
      break;
    case "-":
      computation = prev - current;
      break;
    case "×":
      computation = prev * current;
      break;
    case "÷":
      computation = current !== 0 ? prev / current : "Error";
      break;
    default:
      return "";
  }
  return String(computation);
};

// Format number for display
const formatOperand = (operand) => {
  if (operand == null) return "";
  if (operand === "Error") return "Error";
  const [integer, decimal] = operand.split(".");
  if (decimal == null) {
    return parseInt(integer, 10).toLocaleString("en-US");
  }
  return `${parseInt(integer, 10).toLocaleString("en-US")}.${decimal}`;
};

// Calculator Button Component
const CalcButton = ({ onClick, className = "", children, testId }) => {
  return (
    <button
      data-testid={testId}
      onClick={onClick}
      className={`calc-button ${className}`}
    >
      {children}
    </button>
  );
};

// Main Calculator Component
const Calculator = () => {
  const [{ currentOperand, previousOperand, operation }, dispatch] = useReducer(
    calculatorReducer,
    {
      currentOperand: null,
      previousOperand: null,
      operation: null,
      overwrite: false,
    }
  );

  const addDigit = useCallback((digit) => {
    dispatch({ type: "ADD_DIGIT", digit });
  }, []);

  const chooseOperation = useCallback((operation) => {
    dispatch({ type: "CHOOSE_OPERATION", operation });
  }, []);

  const clear = useCallback(() => {
    dispatch({ type: "CLEAR" });
  }, []);

  const deleteDigit = useCallback(() => {
    dispatch({ type: "DELETE_DIGIT" });
  }, []);

  const evaluate = useCallback(() => {
    dispatch({ type: "EVALUATE" });
  }, []);

  const toggleSign = useCallback(() => {
    dispatch({ type: "TOGGLE_SIGN" });
  }, []);

  const percentage = useCallback(() => {
    dispatch({ type: "PERCENTAGE" });
  }, []);

  // Display value
  const displayValue = currentOperand || "0";
  const displayPrevious = previousOperand && operation 
    ? `${formatOperand(previousOperand)} ${operation}` 
    : "";

  return (
    <div className="calculator-wrapper" data-testid="calculator-wrapper">
      <div className="calculator-container" data-testid="calculator-container">
        {/* Display */}
        <div className="calculator-display" data-testid="calculator-display">
          <div className="display-previous" data-testid="display-previous">
            {displayPrevious}
          </div>
          <div className="display-current" data-testid="display-current">
            {formatOperand(displayValue)}
          </div>
        </div>

        {/* Button Grid */}
        <div className="calculator-grid">
          {/* Row 1 */}
          <CalcButton onClick={clear} className="btn-function" testId="btn-clear">
            AC
          </CalcButton>
          <CalcButton onClick={toggleSign} className="btn-function" testId="btn-toggle-sign">
            +/-
          </CalcButton>
          <CalcButton onClick={percentage} className="btn-function" testId="btn-percentage">
            %
          </CalcButton>
          <CalcButton onClick={() => chooseOperation("÷")} className="btn-secondary" testId="btn-divide">
            ÷
          </CalcButton>

          {/* Row 2 */}
          <CalcButton onClick={() => addDigit("7")} className="btn-default" testId="btn-7">
            7
          </CalcButton>
          <CalcButton onClick={() => addDigit("8")} className="btn-default" testId="btn-8">
            8
          </CalcButton>
          <CalcButton onClick={() => addDigit("9")} className="btn-default" testId="btn-9">
            9
          </CalcButton>
          <CalcButton onClick={() => chooseOperation("×")} className="btn-secondary" testId="btn-multiply">
            ×
          </CalcButton>

          {/* Row 3 */}
          <CalcButton onClick={() => addDigit("4")} className="btn-default" testId="btn-4">
            4
          </CalcButton>
          <CalcButton onClick={() => addDigit("5")} className="btn-default" testId="btn-5">
            5
          </CalcButton>
          <CalcButton onClick={() => addDigit("6")} className="btn-default" testId="btn-6">
            6
          </CalcButton>
          <CalcButton onClick={() => chooseOperation("-")} className="btn-secondary" testId="btn-subtract">
            −
          </CalcButton>

          {/* Row 4 */}
          <CalcButton onClick={() => addDigit("1")} className="btn-default" testId="btn-1">
            1
          </CalcButton>
          <CalcButton onClick={() => addDigit("2")} className="btn-default" testId="btn-2">
            2
          </CalcButton>
          <CalcButton onClick={() => addDigit("3")} className="btn-default" testId="btn-3">
            3
          </CalcButton>
          <CalcButton onClick={() => chooseOperation("+")} className="btn-secondary" testId="btn-add">
            +
          </CalcButton>

          {/* Row 5 */}
          <CalcButton onClick={() => addDigit("0")} className="btn-default btn-wide" testId="btn-0">
            0
          </CalcButton>
          <CalcButton onClick={() => addDigit(".")} className="btn-default" testId="btn-decimal">
            .
          </CalcButton>
          <CalcButton onClick={evaluate} className="btn-accent" testId="btn-equals">
            =
          </CalcButton>
        </div>

        {/* Backspace Button */}
        <div className="backspace-row">
          <CalcButton onClick={deleteDigit} className="btn-backspace" testId="btn-backspace">
            ⌫ مسح
          </CalcButton>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <div className="app-container">
      <Calculator />
    </div>
  );
}

export default App;
