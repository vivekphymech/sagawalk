
const {Sandbox} = require('@e2b/code-interpreter')


async function yoo() {
  

const sbx = await Sandbox.create('vvwib0f9jpdm9452qybz', {
apiKey: process.env.E2B_API_KEY,
})

const files = await sbx.files.list('/home/user')
    console.log(files)}

yoo()