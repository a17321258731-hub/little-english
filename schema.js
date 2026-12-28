const schema={
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "version": {
      "const": 1
    },
    "title": {
      "type": "string",
      "pattern": "\\S"
    },
    "subtitle": {
      "type": "string",
      "pattern": "\\S"
    },
    "words": {
      "type": "array",
      "minItems": 1,
      "items": {
        "$ref": "#/$defs/card"
      }
    },
    "phrases": {
      "type": "array",
      "minItems": 1,
      "items": {
        "$ref": "#/$defs/card"
      }
    },
    "sentences": {
      "type": "array",
      "minItems": 1,
      "items": {
        "$ref": "#/$defs/card"
      }
    },
    "scene": {
      "type": "object",
      "properties": {
        "picture": {
          "type": "string",
          "pattern": "\\S"
        },
        "description": {
          "type": "string",
          "pattern": "\\S"
        },
        "spots": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "object",
            "properties": {
              "x": {
                "type": "number",
                "minimum": 10,
                "maximum": 90
              },
              "y": {
                "type": "number",
                "minimum": 10,
                "maximum": 90
              },
              "label": {
                "type": "string",
                "pattern": "\\S"
              },
              "lines": {
                "type": "array",
                "minItems": 2,
                "items": {
                  "type": "object",
                  "properties": {
                    "speaker": {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    "en": {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    "zh": {
                      "type": "string",
                      "pattern": "\\S"
                    }
                  },
                  "required": [
                    "speaker",
                    "en",
                    "zh"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "x",
              "y",
              "label",
              "lines"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "picture",
        "description",
        "spots"
      ],
      "additionalProperties": false
    },
    "practice": {
      "const": true,
      "description": "各组至少三个双语互异条目，至少三个纯字母单词。"
    },
    "story": {
      "type": "object",
      "properties": {
        "track": {
          "type": "string",
          "pattern": "\\S"
        },
        "label": {
          "type": "string",
          "pattern": "\\S"
        },
        "sections": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "pattern": "\\S"
              },
              "icon": {
                "type": "string",
                "pattern": "\\S"
              },
              "en": {
                "type": "string",
                "pattern": "\\S"
              },
              "zh": {
                "type": "string",
                "pattern": "\\S"
              },
              "question": {
                "type": "string",
                "pattern": "\\S"
              },
              "answer": {
                "type": "string",
                "pattern": "\\S"
              },
              "frame": {
                "type": "object",
                "required": [
                  "start",
                  "image",
                  "left",
                  "top",
                  "width",
                  "height",
                  "alt"
                ],
                "properties": {
                  "start": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 10000
                  },
                  "image": {
                    "type": "string",
                    "pattern": "\\S"
                  },
                  "left": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 10000
                  },
                  "top": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 10000
                  },
                  "width": {
                    "type": "number",
                    "minimum": 1,
                    "maximum": 10000
                  },
                  "height": {
                    "type": "number",
                    "minimum": 1,
                    "maximum": 10000
                  },
                  "alt": {
                    "type": "string",
                    "pattern": "\\S"
                  }
                },
                "additionalProperties": false
              }
            },
            "additionalProperties": false,
            "required": [
              "name",
              "icon",
              "en",
              "zh",
              "question",
              "answer"
            ]
          }
        },
        "groups": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "pattern": "\\S"
              },
              "count": {
                "type": "number",
                "minimum": 1,
                "maximum": 1000
              }
            },
            "additionalProperties": false,
            "required": [
              "name",
              "count"
            ]
          }
        },
        "clips": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "object",
            "properties": {
              "en": {
                "type": "string",
                "pattern": "\\S"
              },
              "start": {
                "type": "number",
                "minimum": 0,
                "maximum": 3600
              },
              "end": {
                "type": "number",
                "minimum": 0,
                "maximum": 3600
              },
              "context": {
                "type": "string",
                "pattern": "\\S"
              }
            },
            "required": [
              "en",
              "start",
              "end"
            ],
            "additionalProperties": false
          }
        }
      },
      "additionalProperties": false,
      "required": [
        "track",
        "label",
        "sections",
        "groups"
      ]
    },
    "roundSize": {
      "const": 10,
      "description": "十题模式，省略时每轮三题"
    },
    "cover": {
      "type": "object",
      "properties": {
        "image": {
          "type": "string",
          "pattern": "\\S"
        },
        "alt": {
          "type": "string",
          "pattern": "\\S"
        },
        "scenes": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "pattern": "\\S"
              },
              "items": {
                "type": "array",
                "minItems": 1,
                "items": {
                  "type": "object",
                  "properties": {
                    "word": {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    "x": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "y": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "en": {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    "zh": {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    "prompt": {
                      "type": "string",
                      "pattern": "\\S"
                    }
                  },
                  "required": [
                    "word",
                    "x",
                    "y",
                    "en",
                    "zh"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "name",
              "items"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "image",
        "alt",
        "scenes"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "version",
    "title",
    "subtitle",
    "words",
    "phrases",
    "sentences"
  ],
  "additionalProperties": false,
  "$defs": {
    "card": {
      "type": "object",
      "properties": {
        "en": {
          "type": "string",
          "pattern": "\\S"
        },
        "zh": {
          "type": "string",
          "pattern": "\\S"
        },
        "icon": {
          "type": "string",
          "pattern": "\\S"
        }
      },
      "required": [
        "en",
        "zh",
        "icon"
      ],
      "additionalProperties": false
    }
  }
}
;
const studySchema={
  "type": "object",
  "properties": {
    "shelfFrame": {
      "type": "object",
      "properties": {
        "image": {
          "type": "string",
          "pattern": "^[a-z0-9-]+\\.jpg$"
        },
        "left": {
          "type": "number",
          "minimum": 0,
          "maximum": 740
        },
        "top": {
          "type": "number",
          "minimum": 0,
          "maximum": 1300
        },
        "width": {
          "type": "number",
          "minimum": 120,
          "maximum": 740
        },
        "height": {
          "type": "number",
          "minimum": 60,
          "maximum": 740
        }
      },
      "required": [
        "image",
        "left",
        "top",
        "width",
        "height"
      ],
      "additionalProperties": false
    },
    "panels": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "string",
        "pattern": "^[a-z0-9-]+\\.jpg$"
      }
    },
    "supplement": {
      "type": "object",
      "properties": {
        "track": {
          "type": "string",
          "pattern": "^[a-z0-9-]+\\.wav$"
        },
        "clips": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "object",
            "properties": {
              "en": {
                "type": "string",
                "pattern": "\\S"
              },
              "start": {
                "type": "number",
                "minimum": 0,
                "maximum": 3600
              },
              "end": {
                "type": "number",
                "minimum": 0,
                "maximum": 3600
              },
              "context": {
                "type": "string",
                "pattern": "\\S"
              },
              "times": {
                "type": "array",
                "minItems": 1,
                "items": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 3600
                }
              }
            },
            "required": [
              "en",
              "start",
              "end",
              "times"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "track",
        "clips"
      ],
      "additionalProperties": false
    },
    "openPage": {
      "type": "number",
      "minimum": 0,
      "maximum": 3600
    },
    "openMovie": {
      "type": "number",
      "minimum": 0,
      "maximum": 3600
    },
    "pages": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "properties": {
          "number": {
            "type": "number",
            "minimum": 0,
            "maximum": 3600
          },
          "image": {
            "type": "string",
            "pattern": "\\S"
          },
          "video": {
            "type": "string",
            "pattern": "\\S"
          },
          "title": {
            "type": "string",
            "pattern": "\\S"
          },
          "guide": {
            "type": "string",
            "pattern": "\\S"
          },
          "movie": {
            "type": "string",
            "pattern": "\\S"
          },
          "points": {
            "type": "array",
            "minItems": 1,
            "items": {
              "type": "object",
              "properties": {
                "x": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 100
                },
                "y": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 100
                },
                "en": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "zh": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "part": {
                  "type": "number",
                  "minimum": 1,
                  "maximum": 3600
                }
              },
              "required": [
                "x",
                "y"
              ],
              "additionalProperties": false
            }
          },
          "reading": {
            "type": "number",
            "minimum": 0,
            "maximum": 100
          }
        },
        "required": [
          "number",
          "image",
          "title",
          "guide",
          "points"
        ],
        "additionalProperties": false
      }
    },
    "lines": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "array",
        "minItems": 1,
        "items": {
          "type": "object",
          "properties": {
            "en": {
              "type": "string",
              "pattern": "\\S"
            },
            "start": {
              "type": "number",
              "minimum": 0,
              "maximum": 3600
            },
            "end": {
              "type": "number",
              "minimum": 0,
              "maximum": 3600
            },
            "times": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "number",
                "minimum": 0,
                "maximum": 3600
              }
            }
          },
          "required": [
            "en",
            "start",
            "end",
            "times"
          ],
          "additionalProperties": false
        }
      }
    },
    "mainName": {
      "type": "string",
      "pattern": "\\S"
    },
    "readings": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string",
            "pattern": "\\S"
          },
          "track": {
            "type": "string",
            "pattern": "^[a-z0-9-]+\\.mp3$"
          },
          "sections": {
            "type": "array",
            "minItems": 1,
            "items": {
              "type": "object",
              "properties": {
                "name": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "icon": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "en": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "zh": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "question": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "answer": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "frame": {
                  "type": "object",
                  "required": [
                    "start",
                    "image",
                    "left",
                    "top",
                    "width",
                    "height",
                    "alt"
                  ],
                  "properties": {
                    "start": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 10000
                    },
                    "image": {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    "left": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 10000
                    },
                    "top": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 10000
                    },
                    "width": {
                      "type": "number",
                      "minimum": 1,
                      "maximum": 10000
                    },
                    "height": {
                      "type": "number",
                      "minimum": 1,
                      "maximum": 10000
                    },
                    "alt": {
                      "type": "string",
                      "pattern": "\\S"
                    }
                  },
                  "additionalProperties": false
                }
              },
              "additionalProperties": false,
              "required": [
                "name",
                "icon",
                "en",
                "zh",
                "question",
                "answer"
              ]
            }
          },
          "lines": {
            "type": "array",
            "minItems": 1,
            "items": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "properties": {
                  "en": {
                    "type": "string",
                    "pattern": "\\S"
                  },
                  "start": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 3600
                  },
                  "end": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 3600
                  },
                  "times": {
                    "type": "array",
                    "minItems": 1,
                    "items": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 3600
                    }
                  }
                },
                "required": [
                  "en",
                  "start",
                  "end",
                  "times"
                ],
                "additionalProperties": false
              }
            }
          }
        },
        "required": [
          "name",
          "track",
          "sections",
          "lines"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "openPage",
    "openMovie",
    "pages",
    "lines"
  ],
  "additionalProperties": false
}
;
function check(rule,value,path){
  const fail=()=>{throw Error('数据格式错误 '+path)}
  if(rule===schema && Array.isArray(value?.story?.clips)){
    const cards=[value.words,value.phrases,value.sentences].flat()
    const texts=new Set(cards.map(c=>c?.en))
    if(texts.size!==cards.length)throw Error('原声匹配需要跨组唯一的英文内容')
    for(const clip of value.story.clips){
      if(!clip||!texts.delete(clip.en)||!(clip.start<clip.end)) fail()
      if('context' in clip&&(!clip.context?.trim()||!value.story.sections?.some(s=>s.en?.includes(clip.context))))fail()
    }
  }
  if(rule.$ref) return check(schema.$defs.card,value,path)
  if('const' in rule){if(value!==rule.const) fail();return}
  if(rule.type==='number'){
    if(!Number.isFinite(value)||value<rule.minimum||value>rule.maximum) fail()
  }else if(rule.type==='string'){
    if(typeof value!=='string'||!new RegExp(rule.pattern).test(value)) fail()
  }else if(rule.type==='array'){
    if(!Array.isArray(value)||value.length<rule.minItems) fail()
    value.forEach((item,i)=>check(rule.items,item,path+'['+i+']'))
  }else if(rule.type==='object'){
    if(!value||typeof value!=='object'||Array.isArray(value)) fail()
    for(const key of Object.keys(value)) if(!Object.hasOwn(rule.properties,key)) fail()
    for(const key of new Set([...rule.required,...Object.keys(value)])) check(rule.properties[key],value[key],path+'.'+key)
  }else fail()
}
