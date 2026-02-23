exports.handler = async (event) => {
  console.log('Create Task Event payload:', event.body);
  return {
    statusCode: 201,
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ message: 'Task Created Successfully!', taskId: '12345' }),
  };
};
