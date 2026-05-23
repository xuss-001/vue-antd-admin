import Mock from 'mockjs'
import '@/mock/extend'
import {parseUrlParams} from '@/utils/request'

const current = new Date().getTime()

const source = Mock.mock({
  'list|100': [{
    'key|+1': 0,
    'no': `${current}-@integer(1,100)`,
    'description': '这是一段描述',
    'callNo|0-50': 5,
    'status|1-4': 1,
    'updatedAt': '@DATETIME',
  }]
})

Mock.mock(RegExp(`${process.env.VUE_APP_API_BASE_URL}/list` + '.*'),'get', ({url}) => {
  const params = parseUrlParams(url)
  let {page, pageSize} = params
  page = parseInt(page, 10)
  pageSize = parseInt(pageSize, 10)
  page = isNaN(page) || page < 1 ? 1 : page
  pageSize = isNaN(pageSize) || pageSize < 1 ? 10 : (pageSize > 100 ? 100 : pageSize)
  page = page - 1

  delete params.page
  delete params.pageSize

  let result = source.list.filter(item => {
    for (let [key, value] of Object.entries(params)) {
      if (item[key] !== value) {
        return false
      }
    }
    return true
  })
  const total = result.length
  if ((page) * pageSize > total) {
    result = []
  } else {
    result = result.slice(page * pageSize, (page + 1) * pageSize)
  }

  return {
    code: 0,
    message: 'success',
    data: {
      page: page + 1,
      pageSize,
      total: 100,
      list: result
    }
  }
})
