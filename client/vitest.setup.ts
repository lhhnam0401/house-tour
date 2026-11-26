// Tell React that tests drive updates through act(), which silences act() warnings
// from the @react-three/test-renderer scene tests.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
