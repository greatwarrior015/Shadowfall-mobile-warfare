// Resolve the vendored WebSocket modules without a network installation.
const path=require('node:path');
process.env.NODE_PATH=path.resolve(__dirname,'../server/vendor');
require('node:module').Module._initPaths();
require('../server/server.cjs');
