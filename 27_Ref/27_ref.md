<div align="center">
  <h1> 30 Days Of React: useRef</h1>
  <a class="header-badge" target="_blank" href="https://www.linkedin.com/in/asabeneh/">
  <img src="https://img.shields.io/badge/style--5eba00.svg?label=LinkedIn&logo=linkedin&style=social">
  </a>
  <a class="header-badge" target="_blank" href="https://twitter.com/Asabeneh">
  <img alt="Twitter Follow" src="https://img.shields.io/twitter/follow/asabeneh?style=social">
  </a>

<sub>Author:
<a href="https://www.linkedin.com/in/asabeneh/" target="_blank">Asabeneh Yetayeh</a><br>
<small> October, 2020</small>
</sub>

</div>

[<< Day 25](../25_Custom_Hooks/25_custom_hooks.md) | [Day 27>>]()

![30 Days of React banner](../images/30_days_of_react_banner_day_27.jpg)

# useRef

In this challenge we have covered, how to handle uncontrolled input data. In this section, we will use the useRef hooks to get input data or to access any DOM element in your React application.

The useRef returns a mutable ref object whose .current property is initialized to the passed argument (initialValue). The returned object will persist for the full lifetime of the component.

In the following example, we see how to get data from input and access elements from the DOM tree using useRef hook.

## Getting Data from input

Let's get data from uncontrolled input element.

```js
import React, { useRef } from 'react'
import ReactDOM from 'react-dom'

const App = (props) => {
  const ref = useRef(null)
  const onClick = () => {
    let value = ref.current.value
    alert(value)
  }
  return (
    <div className='App'>
      <h1>How to use data from uncontrolled input using useRef</h1>
      <input type='text' ref={ref} />
      <br />
      <button onClick={onClick}>Get Input Data</button>
    </div>
  )
}

const rootElement = document.getElementById('root')
ReactDOM.render(<App />, rootElement)
```

## Focus

Using the useRef we can trigger the focus event on input.

```js
import React, { useRef } from 'react'
import ReactDOM from 'react-dom'

const App = (props) => {
  const ref = useRef(null)
  const onClick = () => {
    ref.current.focus()
  }
  return (
    <div className='App'>
      <h1>How to focus on input element useRef</h1>
      <input type='text' ref={ref} />
      <br />
      <button onClick={onClick}>Click to Focus on input</button>
    </div>
  )
}

const rootElement = document.getElementById('root')
ReactDOM.render(<App />, rootElement)
```

## Getting Content from DOM tree

Don't touch the DOM when you develop a React application because React has its own way to manipulate the DOM using the virtual DOM. In case, we get interested to get some content from the DOM tree we can use the useRef hook. See the example:

```js
import React, { useRef } from 'react'
import ReactDOM from 'react-dom'

const App = (props) => {
  const ref = useRef(null)
  const onClick = () => {
    let content = ref.current.textContent
    alert(content)
    console.log(content)
  }
  return (
    <div className='App'>
      <h1 ref={ref}>How to getting content from the DOM tree</h1>
      <button onClick={onClick}>Getting Content</button>
    </div>
  )
}

const rootElement = document.getElementById('root')
ReactDOM.render(<App />, rootElement)
```

## Accessing and Styling a DOM element

We can access and style an element from the DOM tree. See the example below:

```js
import React, { useRef } from 'react'
import ReactDOM from 'react-dom'

const App = (props) => {
  const ref = useRef(null)
  const onClick = () => {
    ref.current.style.backgroundColor = '#61dbfb'
    ref.current.style.padding = '50px'
    ref.current.style.textAlign = 'center'
  }
  return (
    <div className='App'>
      <h1 ref={ref}>How to style HTML from the DOM tree using useRef</h1>
      <button onClick={onClick}>Style it</button>
    </div>
  )
}

const rootElement = document.getElementById('root')
ReactDOM.render(<App />, rootElement
```

# Exercises

1. Develop the following [application](https://www.30daysofreact.com/day-27/hexadecimal-colors). The application generates 27 hexadecimal colors by default. If the generate button get clicked it will generate another new 27 hexadecimal colors.

## Added Activity: Ref Focus Management Lab (R19-T002)

> Note: This is an added applied-lab activity (not an original numbered exercise).

- **Lab files:** [applied-labs/r19-t002/](./applied-labs/r19-t002/README.md) ([example.jsx](./applied-labs/r19-t002/example.jsx), [check.mjs](./applied-labs/r19-t002/check.mjs))
- **Inputs:** Opening the panel via `Open Panel`, typing into the uncontrolled ref-backed input (`""`, `"   "`, or `"  Remember useRef  "`), clicking `Save` or `Close` (or pressing `Escape`).
- **Expected result:** Opening moves focus to the labelled input; typing does not trigger React re-renders; closing or saving a valid note restores focus to `Open Panel`.
- **Exact boundary conditions:**
  1. *Initial mount vs. close transition:* Using `wasOpenRef`, focus is restored to the trigger button only when transitioning from open to closed—never on initial mount.
  2. *Empty / whitespace-only input:* Submitting `""` or `"   "` (`raw.trim().length === 0`) is rejected with an inline validation alert, keeps the panel open, does not save, and keeps/restores focus on the input.
  3. *Null ref guard:* `?.focus()` guards against `null` refs before mount or after unmount.
- **Verification:** Run `node 27_Ref/applied-labs/r19-t002/check.mjs`.
## Added Activity: Ref Focus Deterministic Fixture Lab (R19-T005)

> Note: This is an added applied-lab activity (not an original numbered exercise).

- **Lab files:** [applied-labs/r19-t005/](./applied-labs/r19-t005/README.md) ([example.jsx](./applied-labs/r19-t005/example.jsx), [check.mjs](./applied-labs/r19-t005/check.mjs))
- **Inputs:** Opening the panel via `Open Panel`, typing `"  Deterministic Note  "` into the ref-backed input, pressing `Escape` to cancel, reopening and clicking `Save` with injected `FIXED_CLOCK` (`2026-12-01T10:00:00Z`) and `createMemoryStorage()` fixtures across two isolated browser runs.
- **Expected result:** Opening focuses the input, typing triggers zero re-renders, `Escape`/save restores focus to `Open Panel`, and both isolated runs produce identical deterministic output (`Deterministic Note`, `2026-12-01T10:00:00Z`). Verify with `node 27_Ref/applied-labs/r19-t005/check.mjs`.

🎉 CONGRATULATIONS ! 🎉

[<< Day 25](../25_Custom_Hooks/25_custom_hooks.md) | [Day 27>>]()
