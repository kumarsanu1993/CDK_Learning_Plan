exports.handler = async (event) => {
  console.log('Get Tasks Event!');
  return {
    statusCode: 200,
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ tasks: [{id: '12345', title: 'Learn CDKTF', status: 'In Progress'}] }),
  };
};
