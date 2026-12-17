import '@testing-library/jest-dom'

// jsdom has no scrolling
window.scrollTo = () => {}
