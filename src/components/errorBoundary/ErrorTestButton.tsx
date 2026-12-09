import { useState } from 'react';

export function ErrorTestButton() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test Error Boundary');
  }

  return (
    <button className="error-test-button" onClick={() => setShouldThrow(true)}>
      Test Error
    </button>
  );
}
