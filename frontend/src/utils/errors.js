// Turns a failed API call into a list of readable messages.
// Example: { name: ["This field may not be blank."] } -> ["name: This field may not be blank."]
export function collectErrors(error) {
  if (!error.response) {
    return ['Cannot reach the server. Is the backend running?']
  }

  const data = error.response.data
  if (!data || typeof data !== 'object') {
    return ['Something went wrong on the server.']
  }

  return Object.entries(data).flatMap(([field, messages]) =>
    [].concat(messages).map((message) =>
      field === 'detail' || field === 'non_field_errors'
        ? message
        : `${field}: ${message}`,
    ),
  )
}