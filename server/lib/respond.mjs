// Runs a handler and turns its { status, body } into a web Response without leaking error details.
export const respond = async (work) => {
    try {
        const { status, body } = await work();

        return Response.json(body, { status });
    } catch (error) {
        console.error(error);

        return Response.json({ message: 'Something went wrong' }, { status: 500 });
    }
};
