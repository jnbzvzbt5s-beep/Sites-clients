const APERCU = false, IMG = p => 'img/' + p + '.webp';
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));
;
/* Al Taglio : toutes les informations du restaurant, au même endroit pour les trois sites.
   Changer un prix ou un horaire ici suffit, puis relancer outils/construire.mjs */
const LIEU = {
  nom: 'Al Taglio', rue: '28, rue des Bains', cp: 'L-1212', ville: 'Luxembourg', quartier: 'Ville-Haute',
  tel: '+352621155810', telAffiche: '+352 621 155 810', insta: 'al_taglio.lux',
  fiche: 'https://maps.app.goo.gl/3unHFRzW1LsdknXcA',
  adresseCarte: 'Al Taglio, 28 Rue des Bains, 1212 Luxembourg'
};
/* minutes depuis minuit ; au-delà de 1440, la fermeture a lieu le lendemain (1620 = 3 h du matin). 0 = dimanche */
const HORAIRES = {
  1: [[720, 900], [1020, 1320]], 2: [[720, 900], [1020, 1320]], 3: [[720, 900], [1020, 1320]], 4: [[720, 900], [1020, 1320]],
  5: [[720, 900], [1020, 1620]], 6: [[720, 1620]], 0: [[720, 1320]]
};
/* ingrédient : [fr, en, de, pt] */
const ING = {
  tomate: ['sauce tomate', 'tomato sauce', 'Tomatensauce', 'molho de tomate'],
  fdl: ['mozzarella fior di latte', 'fior di latte mozzarella', 'Mozzarella Fior di Latte', 'mozzarella fior di latte'],
  basilic: ['basilic', 'basil', 'Basilikum', 'manjericão'],
  anchois: ['anchois', 'anchovies', 'Sardellen', 'anchovas'],
  ail: ['ail', 'garlic', 'Knoblauch', 'alho'],
  origan: ['origan', 'oregano', 'Oregano', 'orégãos'],
  champignons: ['champignons', 'mushrooms', 'Champignons', 'cogumelos'],
  jambon: ['jambon cuit', 'cooked ham', 'Kochschinken', 'fiambre'],
  olives: ['olives noires', 'black olives', 'schwarze Oliven', 'azeitonas pretas'],
  artichauts: ['artichauts', 'artichokes', 'Artischocken', 'alcachofras'],
  scamorza: ['scamorza fumée', 'smoked scamorza', 'geräucherte Scamorza', 'scamorza fumada'],
  chevre: ['chèvre', 'goat cheese', 'Ziegenkäse', 'queijo de cabra'],
  gorgonzola: ['gorgonzola', 'gorgonzola', 'Gorgonzola', 'gorgonzola'],
  salami: ['salami piquant', 'spicy salami', 'scharfe Salami', 'salame picante'],
  thon: ['thon', 'tuna', 'Thunfisch', 'atum'],
  oignon: ['oignon rouge', 'red onion', 'rote Zwiebel', 'cebola roxa'],
  crevettes: ['crevettes', 'prawns', 'Garnelen', 'camarões'],
  courgettes: ['courgettes', 'courgettes', 'Zucchini', 'curgetes'],
  saucisse: ['saucisse', 'Italian sausage', 'Salsiccia', 'salsicha italiana'],
  patate: ['pommes de terre', 'potatoes', 'Kartoffeln', 'batatas'],
  parmesan: ['parmesan', 'parmesan', 'Parmesan', 'parmesão'],
  romarin: ['romarin', 'rosemary', 'Rosmarin', 'alecrim'],
  aubergine: ['aubergine', 'aubergine', 'Aubergine', 'beringela'],
  poivrons: ['poivrons', 'peppers', 'Paprika', 'pimentos'],
  cerises: ['tomates cerises', 'cherry tomatoes', 'Kirschtomaten', 'tomate-cereja'],
  parme: ['jambon de Parme', 'Parma ham', 'Parmaschinken', 'presunto de Parma'],
  roquette: ['roquette', 'rocket', 'Rucola', 'rúcula'],
  grana: ['grana', 'grana', 'Grana', 'grana'],
  mortadelle: ['mortadelle', 'mortadella', 'Mortadella', 'mortadela'],
  burrata: ['burrata', 'burrata', 'Burrata', 'burrata'],
  pistache: ['pistache', 'pistachio', 'Pistazien', 'pistácio'],
  pesto: ['pesto de pistache', 'pistachio pesto', 'Pistazienpesto', 'pesto de pistácio'],
  wurstel: ['wurstel', 'frankfurter', 'Würstchen', 'salsicha de Frankfurt'],
  pecorino: ['pecorino', 'pecorino', 'Pecorino', 'pecorino'],
  bacon: ['bacon', 'bacon', 'Bacon', 'bacon'],
  safran: ['safran', 'saffron', 'Safran', 'açafrão'],
  saumon: ['saumon fumé', 'smoked salmon', 'Räucherlachs', 'salmão fumado'],
  ricotta: ['ricotta', 'ricotta', 'Ricotta', 'ricota'],
  mer: ['fruits de mer', 'seafood', 'Meeresfrüchte', 'marisco'],
  cepes: ['cèpes', 'porcini', 'Steinpilze', 'boletos'],
  noix: ['noix', 'walnuts', 'Walnüsse', 'nozes'],
  carbonara: ['sauce carbonara', 'carbonara sauce', 'Carbonara-Sauce', 'molho carbonara'],
  truffe: ['sauce à la truffe', 'truffle sauce', 'Trüffelsauce', 'molho de trufa'],
  poivre: ['poivre', 'black pepper', 'Pfeffer', 'pimenta-preta']
};
/* numéros européens des allergènes affichés sur la carte du restaurant */
const ALLERGENES = {
  1: ['gluten', 'gluten', 'Gluten', 'glúten'], 2: ['crustacés', 'crustaceans', 'Krebstiere', 'crustáceos'],
  3: ['œufs', 'eggs', 'Eier', 'ovos'], 4: ['poisson', 'fish', 'Fisch', 'peixe'],
  7: ['lait', 'milk', 'Milch', 'leite'], 8: ['fruits à coque', 'nuts', 'Schalenfrüchte', 'frutos de casca rija'],
  14: ['mollusques', 'molluscs', 'Weichtiere', 'moluscos']
};
/* id, nom, allergènes, ingrédients, prix normale, prix maxi, prix de la part (null = pas à la part) */
const CARTE = [
  ['margherita', 'Margherita', [1, 7], 'tomate fdl basilic', 10, 20, 2.5],
  ['marinara', 'Marinara', [1, 4], 'tomate anchois ail origan', 10, 20, 2.5],
  ['prosciutto-funghi', 'Prosciutto cotto e funghi', [1, 7], 'tomate fdl champignons jambon', 14, 28, 3.5],
  ['4-stagioni', '4 Stagioni', [1, 7], 'tomate fdl jambon champignons olives artichauts', 16, 32, 4],
  ['4-formaggi', '4 Formaggi', [1, 7], 'fdl scamorza chevre gorgonzola', 18, 36, 4.5],
  ['diavola', 'Diavola', [1, 7], 'tomate fdl salami', 12, 28, 3.5],
  ['tonno', 'Tonno', [1, 4, 7], 'tomate fdl thon artichauts oignon', 15, 30, 3.8],
  ['gamberetti-zucchine', 'Gamberetti e zucchine', [1, 2, 7], 'fdl crevettes courgettes', 20, 40, 5],
  ['patate-salsiccia', 'Patate e salsiccia', [1, 7], 'fdl saucisse patate parmesan romarin', 17, 34, 4.2],
  ['vegetariana', 'Vegetariana', [1, 7], 'tomate fdl courgettes aubergine oignon champignons poivrons cerises', 17, 34, 4.2],
  ['parma', 'Parma', [1, 7], 'fdl parme roquette grana', 20, 40, 5],
  ['mortadella', 'Mortadella', [1, 7, 8], 'fdl mortadelle burrata pistache pesto', 20, 40, 5],
  ['patate-wurstel', 'Patate e wurstel', [1, 7], 'tomate fdl wurstel patate romarin', 14, 28, 3.5],
  ['capricciosa', 'Capricciosa', [1, 7], 'tomate fdl champignons jambon artichauts olives', 16, 32, 4],
  ['anconetana', 'Anconetana', [1, 7], 'fdl scamorza pecorino patate bacon', 20, 40, 5],
  ['evandro', 'Evandro', [1, 7], 'fdl safran pecorino champignons saucisse', 20, 40, 5],
  ['numana', 'Numana', [1, 4, 7, 8], 'fdl safran saumon pistache', 20, 40, 5],
  ['sirolo', 'Sirolo', [1, 4, 7, 8], 'tomate fdl poivrons saumon ricotta pistache', 20, 40, 5],
  ['loreto', 'Loreto', [1, 7], 'tomate fdl poivrons saucisse', 17, 34, 4.2],
  ['due-sorelle', 'Due Sorelle', [1, 2, 14], 'tomate mer origan', 20, 40, 5],
  ['monte-conero', 'Monte Conero', [1, 7, 8], 'fdl parmesan cepes saucisse noix', 20, 40, 5],
  ['castelfidardo', 'Castelfidardo', [1, 7, 8], 'fdl pesto saucisse burrata', 20, 40, 5],
  ['azzurra', 'Azzurra', [1, 7, 8], 'fdl gorgonzola pesto bacon', 20, 40, 5],
  ['norcina', 'Norcina', [1, 7], 'fdl parmesan champignons saucisse truffe poivre', 20, 40, 5],
  ['carbonara', 'Carbonara', [1, 3, 7], 'fdl carbonara bacon poivre', 20, 40, null]
].map(([id, nom, al, ing, normale, maxi, part], i) => ({ n: i + 1, id, nom, al, ing: ing.split(' '), normale, maxi, part }));
const PRIX_TROIS_GOUTS = 40;
/* Heure de Luxembourg, ouverture, prix, liens. Aucune dépendance. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let LANGUE = 'fr'; const LANGUES = ['fr', 'en', 'de', 'pt'], LOCALE = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', pt: 'pt-PT' };
const tr = l => l[LANGUES.indexOf(LANGUE)] ?? l[0];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NB = '\u00a0';
const euro = (v, l = LANGUE) => { const s = Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', l === 'en' ? '.' : ','); return l === 'en' ? '€' + s : s + NB + '€'; };
const nomsIng = (p, l = LANGUE) => { const t = p.ing.map(k => ING[k][LANGUES.indexOf(l)]).join(', '); return t[0].toUpperCase() + t.slice(1); };
const vegetarienne = p => !p.ing.some(k => ['anchois', 'jambon', 'salami', 'thon', 'crevettes', 'saucisse', 'parme', 'mortadelle', 'wurstel', 'bacon', 'saumon', 'mer', 'carbonara'].includes(k));
/* Horloge : ?maintenant=2027-01-02T01:30 permet de voir le site à une autre heure (heure de Luxembourg). */
const FIGE = (() => { try { return new URLSearchParams(location.search || window.RECHERCHE || '').get('maintenant'); } catch { return null; } })();
function horloge(d) {
  if (!d && FIGE) { const [, a, m, j, h, mi] = FIGE.match(/(\d+)-(\d+)-(\d+)T(\d+):(\d+)/).map(Number); return { a, m, j, js: new Date(Date.UTC(a, m - 1, j)).getUTCDay(), min: h * 60 + mi }; }
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Luxembourg', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d || new Date()).map(x => [x.type, +x.value]));
  return { a: p.year, m: p.month, j: p.day, js: new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(), min: p.hour * 60 + p.minute };
}
const jourPlus = (t, n) => { const d = new Date(Date.UTC(t.a, t.m - 1, t.j + n)); return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, j: d.getUTCDate(), js: d.getUTCDay(), min: 0 }; };
/* ouvert ? jusqu'à quand ? sinon, prochaine ouverture : { dans: nombre de jours, a: minutes } */
function etat(t = horloge()) {
  for (const [, f] of HORAIRES[(t.js + 6) % 7]) if (f > 1440 && t.min < f - 1440) return { ouvert: true, fin: f - 1440, reste: f - 1440 - t.min, veille: true };
  for (const [d, f] of HORAIRES[t.js]) if (t.min >= d && t.min < f) return { ouvert: true, fin: f, reste: f - t.min };
  for (let n = 0; n < 8; n++) for (const [d] of HORAIRES[(t.js + n) % 7]) if (n || d > t.min) return { ouvert: false, dans: n, a: d, js: (t.js + n) % 7 };
}
function heure(m, l = LANGUE) {
  m %= 1440; const h = Math.floor(m / 60), k = m % 60, kk = String(k).padStart(2, '0');
  if (l === 'en') { const x = h % 12 || 12; return (h === 0 && !k ? 'midnight' : h === 12 && !k ? 'noon' : x + (k ? ':' + kk : '') + NB + (h < 12 ? 'am' : 'pm')); }
  if (l === 'de') return h + (k ? ':' + kk : '') + NB + 'Uhr';
  if (l === 'pt') return h + 'h' + (k ? kk : '');
  return h === 0 && !k ? 'minuit' : h + NB + 'h' + (k ? NB + kk : '');
}
const JOURS = { fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], pt: ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'] };
const nomJour = (js, l = LANGUE) => JOURS[l][js];
const plage = ([d, f], l = LANGUE) => l === 'en' ? heure(d, l) + '–' + heure(f, l) : l === 'de' ? heure(d, l).replace(NB + 'Uhr', '') + '–' + heure(f, l) : l === 'pt' ? heure(d, l) + '–' + heure(f, l) : heure(d, l) + ' – ' + heure(f, l);
/* phrases d'état : { titre, suite } */
function phraseEtat(e = etat(), l = LANGUE) {
  const nuit = e.ouvert && (e.veille || e.fin > 1440);
  if (e.ouvert) {
    const h = heure(e.fin, l);
    const T = { fr: ['Ouvert', `jusqu’à ${h}${nuit ? ' du matin' : ''}`], en: ['Open', `until ${h}`], de: ['Geöffnet', `bis ${h}${nuit ? ' morgens' : ''}`], pt: ['Aberto', `até às ${h}${nuit ? ' da manhã' : ''}`] }[l];
    return { titre: T[0], suite: T[1], urgent: e.reste <= 30 };
  }
  const h = heure(e.a, l), j = nomJour(e.js, l);
  const S = { fr: e.dans === 0 ? `ouvre à ${h}` : e.dans === 1 ? `ouvre demain à ${h}` : `ouvre ${j} à ${h}`, en: e.dans === 0 ? `opens at ${h}` : e.dans === 1 ? `opens tomorrow at ${h}` : `opens ${j} at ${h}`, de: e.dans === 0 ? `öffnet um ${h}` : e.dans === 1 ? `öffnet morgen um ${h}` : `öffnet ${j} um ${h}`, pt: e.dans === 0 ? `abre às ${h}` : e.dans === 1 ? `abre amanhã às ${h}` : `abre ${j} às ${h}` }[l];
  return { titre: { fr: 'Fermé', en: 'Closed', de: 'Geschlossen', pt: 'Fechado' }[l], suite: S };
}
/* jours fériés au Luxembourg : l'horaire peut changer, le site le signale */
function ferie(t = horloge()) {
  const { a } = t, x = a % 19, b = Math.floor(a / 100), c = a % 100, d = (19 * x + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - c % 4) % 7, f = d + e - 7 * Math.floor((x + 11 * d + 22 * e) / 451) + 114;
  const p = Date.UTC(a, Math.floor(f / 31) - 1, f % 31 + 1), z = n => { const q = new Date(p + n * 864e5); return (q.getUTCMonth() + 1) + '-' + q.getUTCDate(); };
  const F = { '1-1': ['Jour de l’an', 'New Year’s Day', 'Neujahr', 'Ano Novo'], [z(1)]: ['Lundi de Pâques', 'Easter Monday', 'Ostermontag', 'Segunda-feira de Páscoa'], '5-1': ['Fête du Travail', 'Labour Day', 'Tag der Arbeit', 'Dia do Trabalhador'], '5-9': ['Journée de l’Europe', 'Europe Day', 'Europatag', 'Dia da Europa'], [z(39)]: ['Ascension', 'Ascension Day', 'Christi Himmelfahrt', 'Ascensão'], [z(50)]: ['Lundi de Pentecôte', 'Whit Monday', 'Pfingstmontag', 'Segunda-feira de Pentecostes'], '6-23': ['Fête nationale', 'National Day', 'Nationalfeiertag', 'Dia Nacional'], '8-15': ['Assomption', 'Assumption Day', 'Mariä Himmelfahrt', 'Assunção'], '11-1': ['Toussaint', 'All Saints’ Day', 'Allerheiligen', 'Todos os Santos'], '12-25': ['Noël', 'Christmas Day', 'Weihnachten', 'Natal'], '12-26': ['Saint-Étienne', 'St Stephen’s Day', 'Stephanstag', 'Dia de Santo Estêvão'] };
  return F[t.m + '-' + t.j] || null;
}
/* avis à afficher si aujourd'hui ou demain est férié */
function avisFerie(l = LANGUE) {
  const t = horloge(), i = LANGUES.indexOf(l);
  for (const n of [0, 1]) { const f = ferie(jourPlus(t, n)); if (f) return [n ? `Demain, ${f[0]} : les horaires peuvent changer. Un appel suffit pour vérifier.` : `${f[0]} : les horaires peuvent changer aujourd’hui. Un appel suffit pour vérifier.`, `${n ? 'Tomorrow is' : 'Today is'} ${f[1]}: hours may change. A quick call will confirm.`, `${n ? 'Morgen ist' : 'Heute ist'} ${f[2]}: Die Öffnungszeiten können abweichen. Rufen Sie kurz an.`, `${n ? 'Amanhã' : 'Hoje'}, ${f[3]}: o horário pode mudar. Basta ligar para confirmar.`][i]; }
  return '';
}
const LIENS = {
  tel: 'tel:' + LIEU.tel,
  google: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(LIEU.adresseCarte),
  apple: 'https://maps.apple.com/?daddr=' + encodeURIComponent('28 Rue des Bains, 1212 Luxembourg'),
  waze: 'https://waze.com/ul?navigate=yes&q=' + encodeURIComponent('28 Rue des Bains, 1212 Luxembourg'),
  insta: 'https://www.instagram.com/' + LIEU.insta + '/', fiche: LIEU.fiche,
  carte: 'https://maps.google.com/maps?output=embed&z=16&q=' + encodeURIComponent('28 Rue des Bains, 1212 Luxembourg')
};
const sms = texte => `sms:${LIEU.tel}?&body=${encodeURIComponent(texte)}`;
async function copier(texte) {
  try { await navigator.clipboard.writeText(texte); return true; } catch {
    const z = document.createElement('textarea'); z.value = texte; z.style.cssText = 'position:fixed;opacity:0'; document.body.append(z); z.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } z.remove(); return ok;
  }
}
const memoire = { lire(k) { try { return JSON.parse(localStorage.getItem('altaglio.' + k)); } catch { return null; } }, ecrire(k, v) { try { localStorage.setItem('altaglio.' + k, JSON.stringify(v)); } catch { } } };
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* en démonstration, on montre le SMS au lieu d'écrire au vrai restaurant */
function envoyerSms(txt) {
  if (!APERCU) { location.href = sms(txt); return; }
  const d = document.createElement('dialog'); d.setAttribute('aria-label', 'SMS de démonstration');
  d.style.cssText = 'border:0;border-radius:16px;padding:24px;width:min(440px,92vw);max-height:88dvh;overflow:auto;background:#fff;color:#17191A;font:400 17px/1.45 inherit';
  d.innerHTML = `<p style="font-weight:700;font-size:20px;line-height:1.25">Voici le SMS que le restaurant recevra</p><pre style="font:500 16px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;margin:16px 0;padding:16px;border-radius:14px;background:#EEF1F1;color:#17191A">${esc(txt)}</pre><p>Démonstration : rien n’est envoyé. Une fois le site en ligne, ce texte s’ouvre dans Messages, prêt à partir.</p><button style="margin-top:18px;min-height:50px;width:100%;border-radius:10px;background:#17191A;color:#fff;font-weight:700">Compris</button>`;
  document.body.append(d); d.addEventListener('close', () => d.remove()); d.querySelector('button').onclick = () => d.close(); d.showModal();
}
if (typeof APERCU !== 'undefined' && APERCU) document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="sms:"]'); if (a) { e.preventDefault(); envoyerSms(decodeURIComponent(a.getAttribute('href').split('body=')[1] || '')); } });
/* Collez ici de vrais avis Google (avec l'accord de leurs auteurs) : { nom: 'Prénom N.', note: 5, texte: '…' }. */
const AVIS = [];
/* PIZZAS_RENDUES : les 25 illustrations sont utilisées */
/* ---------- réglages à valider avec le restaurant ---------- */
const REGLAGES = {
  preparation: 20,        // minutes entre la commande et le premier retrait proposé
  livraison: false,       // true : ajoute « En livraison » et le champ adresse
  paiementLien: true,     // le restaurant répond au SMS avec son lien de paiement (Payconiq, SumUp, Stripe…)
  whatsapp: false         // true si le numéro répond aussi sur WhatsApp
};
/* textes de la page : le français est dans index.html, ici anglais, allemand, portugais */
const TR = {
  saut: ['Skip to content', 'Zum Inhalt', 'Ir para o conteúdo'], n_accueil: ['Home', 'Start', 'Início'], n_carte: ['Menu', 'Karte', 'Ementa'], n_lieu: ['The place', 'Das Lokal', 'O espaço'], n_resa: ['Book', 'Reservieren', 'Reservar'], n_venir: ['Visit', 'Anfahrt', 'Visitar'], n_cmd: ['Order', 'Bestellung', 'Encomenda'],
  h1: ['The Conero coast, by the slice.', 'Die Conero-Küste, im Stück.', 'A costa do Conero, à fatia.'], intro: ['Twenty-five pizzas on the slate counter, rue des Bains. Slices start at €2.50.', 'Fünfundzwanzig Pizzen auf der Schiefertheke, rue des Bains. Das Stück ab 2,50 €.', 'Vinte e cinco pizzas no balcão de ardósia, rue des Bains. A fatia desde 2,50 €.'], b_cmd: ['Order', 'Bestellen', 'Encomendar'], b_resa1: ['Book a table', 'Tisch reservieren', 'Reservar mesa'],
  h_coupe: ['You do the cutting.', 'Jetzt schneiden Sie.', 'Agora corta você.'], p_coupe: ['“Al taglio” means “by the cut”. Grab the wheel and run it through the pizza.', '„Al taglio“ heißt „am Stück geschnitten“. Nehmen Sie den Pizzaroller und fahren Sie durch die Pizza.', '«Al taglio» quer dizer «ao corte». Pegue no cortador e atravesse a pizza.'],
  c1: ['pizzas on the menu', 'Pizzen auf der Karte', 'pizzas na ementa'], c2: ['a slice, to start with', 'das Stück, zum Einstieg', 'a fatia, para começar'], c3n: ['7 days', '7 Tage', '7 dias'], c3: ['a week', 'die Woche geöffnet', 'por semana'], c4: ['on Friday and Saturday nights', 'morgens, freitags und samstags', 'da manhã, à sexta e ao sábado'],
  h_comptoir: ['On the counter', 'An der Theke', 'No balcão'], b_photos: ['All the photos', 'Alle Fotos', 'Todas as fotos'], h_sept: ['Seven pizzas are named after the coast.', 'Sieben Pizzen tragen einen Namen der Küste.', 'Sete pizzas têm um nome da costa.'], b_conero: ['Follow the coast', 'Der Küste folgen', 'Seguir a costa'],
  h_avis: ['Tried it?', 'Schon probiert?', 'Já provou?'], p_avis: ['Your photo helps people still hesitating at the window.', 'Ihr Foto hilft allen, die noch vor dem Fenster überlegen.', 'A sua foto ajuda quem ainda hesita diante da montra.'], b_avis: ['Leave a Google review', 'Auf Google bewerten', 'Deixar opinião no Google'],
  h_carte: ['The menu', 'Die Karte', 'A ementa'], r_trio: ['Three-flavour maxi', 'Maxi mit drei Sorten', 'Maxi de três sabores'], b_hasard: ['Choose for me', 'Wählen Sie für mich', 'Escolha por mim'], f_cherche: ['Search a pizza or an ingredient', 'Pizza oder Zutat suchen', 'Procurar pizza ou ingrediente'],
  mention: ['All our dough contains gluten. If you have a severe allergy, call us before ordering. The small pictures on the menu are illustrations based on the recipes.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen. Die kleinen Bilder der Karte sind Illustrationen nach den Rezepten.', 'Todas as massas contêm glúten. Em caso de alergia grave, ligue antes de encomendar. As miniaturas da ementa são ilustrações feitas a partir das receitas.'],
  h_conero: ['One coast, seven pizzas.', 'Eine Küste, sieben Pizzen.', 'Uma costa, sete pizzas.'], p_conero: ['Monte Conero drops into the Adriatic just south of Ancona. It is painted at the top of our menu, and its villages gave their names to seven recipes.', 'Der Monte Conero fällt südlich von Ancona in die Adria. Er ist oben auf unsere Karte gemalt, und seine Dörfer gaben sieben Rezepten ihren Namen.', 'O monte Conero cai no Adriático a sul de Ancona. Está pintado no topo da nossa ementa, e as suas aldeias deram nome a sete receitas.'],
  h_lieu: ['Make night fall.', 'Lassen Sie es Nacht werden.', 'Faça cair a noite.'], p_lieu: ['Slide across the photo: the same window at noon and at three in the morning.', 'Schieben Sie über das Foto: dasselbe Fenster mittags und um drei Uhr morgens.', 'Deslize sobre a foto: a mesma montra, ao meio-dia e às três da manhã.'], h_gal: ['It’s all on the board already.', 'Alles liegt schon auf dem Brett.', 'Já está tudo na tábua.'],
  h_commande: ['Your order', 'Ihre Bestellung', 'A sua encomenda'], vide: ['It’s empty for now. Choose your pizzas on the menu and they will show up here.', 'Noch ist sie leer. Wählen Sie Ihre Pizzen auf der Karte, sie erscheinen dann hier.', 'Por agora está vazia. Escolha as pizzas na ementa e elas aparecem aqui.'], b_voir_carte: ['See the menu', 'Zur Karte', 'Ver a ementa'], total: ['Total', 'Summe', 'Total'], b_encore: ['Add another pizza', 'Noch eine Pizza', 'Juntar outra pizza'],
  l_mode: ['How would you like it?', 'Wie möchten Sie sie?', 'Como prefere?'], l_adresse: ['Delivery address', 'Lieferadresse', 'Morada de entrega'], l_quand: ['When for?', 'Für wann?', 'Para quando?'], l_jour: ['Day', 'Tag', 'Dia'], l_heure: ['Time', 'Uhrzeit', 'Hora'], l_nom: ['Your first name', 'Ihr Vorname', 'O seu nome'], l_note: ['A note for the kitchen (optional)', 'Hinweis für die Küche (optional)', 'Uma nota para a cozinha (opcional)'], l_paie: ['How will you pay?', 'Wie zahlen Sie?', 'Como paga?'],
  b_sms: ['Order by text', 'Per SMS bestellen', 'Encomendar por SMS'], p_sms: ['Your phone opens a ready-written text, in French for the kitchen. You send it, the restaurant replies.', 'Ihr Handy öffnet eine fertige SMS, auf Französisch für die Küche. Sie senden sie ab, das Restaurant antwortet.', 'O telemóvel abre um SMS já escrito, em francês para a cozinha. Envia, e o restaurante responde.'], b_ticket: ['Read the message', 'Nachricht lesen', 'Ler a mensagem'],
  h_resa: ['Book a table', 'Tisch reservieren', 'Reservar mesa'], q_p: ['How many people?', 'Wie viele Personen?', 'Quantas pessoas?'], q_j: ['Which day?', 'An welchem Tag?', 'Que dia?'], q_h: ['What time?', 'Um wie viel Uhr?', 'A que horas?'], l_nom_r: ['Your name', 'Ihr Name', 'O seu nome'], b_resa: ['Request the table by text', 'Tisch per SMS anfragen', 'Pedir a mesa por SMS'], p_resa: ['The table is yours once the restaurant says yes.', 'Der Tisch gehört Ihnen, sobald das Restaurant zusagt.', 'A mesa é sua quando o restaurante responder que sim.'],
  ville: ['L-1212 Luxembourg, Upper Town', 'L-1212 Luxemburg, Oberstadt', 'L-1212 Luxemburgo, Cidade Alta'], plans: ['Apple Maps', 'Apple Karten', 'Mapas'], h_heures: ['Opening hours', 'Öffnungszeiten', 'Horário'], b_copier: ['Copy the address', 'Adresse kopieren', 'Copiar a morada'], b_lieu: ['See the place, day and night', 'Das Lokal bei Tag und Nacht', 'Ver o espaço, de dia e de noite'],
  h_ecrire: ['Write to us', 'Schreiben Sie uns', 'Escreva-nos'], p_ecrire: ['A large table, an allergy question, something you left behind. For an answer right away, call.', 'Eine große Runde, eine Frage zu Allergenen, etwas vergessen. Für eine sofortige Antwort rufen Sie an.', 'Uma mesa grande, uma dúvida sobre alergénios, um objeto esquecido. Para uma resposta imediata, ligue.'], f_nom: ['Your name', 'Ihr Name', 'O seu nome'], f_joindre: ['Phone or email', 'Telefon oder E-Mail', 'Telefone ou e-mail'], f_message: ['Your message', 'Ihre Nachricht', 'A sua mensagem'], b_envoyer: ['Send', 'Senden', 'Enviar'], b_sms2: ['Send as a text', 'Per SMS senden', 'Enviar por SMS'], credit: ['Website by', 'Website von', 'Site feito por']
};
/* textes fabriqués par le script : fr, en, de, pt */
const TX = {
  pas_part: ['Entière ou maxi seulement', 'Whole or maxi only', 'Nur ganz oder Maxi', 'Só inteira ou maxi'],
  aj_part: ['Ajouter la part', 'Add a slice', 'Ein Stück dazu', 'Adicionar a fatia'],
  aj_normale: ['Ajouter l’entière', 'Add a whole one', 'Ganze Pizza dazu', 'Adicionar a inteira'],
  aj_maxi: ['Ajouter la maxi', 'Add a maxi', 'Maxi dazu', 'Adicionar a maxi'],
  avec: ['avec', 'with', 'mit', 'com'],
  sans: ['sans', 'without', 'ohne', 'sem'],
  t_pers: ['Personnes', 'People', 'Personen', 'Pessoas'],
  t_veg: ['Sans viande ni poisson', 'No meat or fish', 'Ohne Fleisch und Fisch', 'Sem carne nem peixe'],
  b_autre: ['Une autre idée', 'Another idea', 'Andere Idee', 'Outra ideia'],
  f_ph: ['Truffe, chèvre, saumon…', 'Truffle, goat cheese, salmon…', 'Trüffel, Ziegenkäse, Lachs…', 'Trufa, queijo de cabra, salmão…'],
  f_evite: ['Je ne veux pas de', 'I avoid', 'Ohne', 'Sem'],
  f_gluten: ['Toutes les pâtes contiennent du gluten. Allergie sévère : appelez-nous avant de commander.', 'All our dough contains gluten. Severe allergy: call us before ordering.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen.', 'Todas as massas contêm glúten. Alergia grave: ligue antes de encomendar.'],
  fermer: ['Fermer', 'Close', 'Schließen', 'Fechar'],
  emporter: ['À emporter', 'Takeaway', 'Zum Mitnehmen', 'Para levar'],
  place: ['Sur place', 'Eat in', 'Hier essen', 'Comer cá'],
  livraison: ['En livraison', 'Delivery', 'Lieferung', 'Entrega'],
  comptoir: ['Au comptoir', 'At the counter', 'An der Theke', 'No balcão'],
  lien: ['Par lien sécurisé', 'By secure link', 'Per sicherem Link', 'Por link seguro'],
  p_lien: ['Le restaurant vous envoie le lien par SMS avec sa confirmation.', 'The restaurant texts you the link with its confirmation.', 'Das Restaurant schickt den Link per SMS mit der Bestätigung.', 'O restaurante envia o link por SMS com a confirmação.'],
  b_cticket: ['Copier le message', 'Copy the message', 'Nachricht kopieren', 'Copiar a mensagem'],
  copie: ['Copié', 'Copied', 'Kopiert', 'Copiado'],
  m_trois: ['Trois goûts', 'Three flavours', 'Drei Sorten', 'Três sabores'],
  toutes: ['Toutes', 'All', 'Alle', 'Todas'],
  rosse: ['À la tomate', 'With tomato', 'Mit Tomate', 'Com tomate'],
  bianche: ['Sans tomate', 'No tomato', 'Ohne Tomate', 'Sem tomate'],
  veg: ['Sans viande ni poisson', 'No meat or fish', 'Ohne Fleisch und Fisch', 'Sem carne nem peixe'],
  mer: ['De la mer', 'From the sea', 'Aus dem Meer', 'Do mar'],
  aucune: ['Aucune pizza ne correspond.', 'No pizza matches.', 'Keine Pizza passt.', 'Nenhuma pizza corresponde.'],
  effacer: ['Tout effacer', 'Clear all', 'Alles löschen', 'Limpar tudo'],
  choisir: ['Choisir', 'Choose', 'Wählen', 'Escolher'],
  ajouter: ['Ajouter', 'Add', 'Hinzufügen', 'Adicionar'],
  retirer: ['Retirer', 'Remove', 'Entfernen', 'Retirar'],
  asap: ['Dès que possible', 'As soon as possible', 'So bald wie möglich', 'Logo que possível'],
  nuit: ['Cette nuit', 'Tonight', 'Heute Nacht', 'Esta noite'],
  auj: ['Aujourd’hui', 'Today', 'Heute', 'Hoje'],
  demain: ['Demain', 'Tomorrow', 'Morgen', 'Amanhã'],
  prix_en: { part: ['La part', 'Slice', 'Stück', 'Fatia'], normale: ['Entière', 'Whole', 'Ganz', 'Inteira'], maxi: ['Maxi', 'Maxi', 'Maxi', 'Maxi'] },
  allerg: ['Allergènes', 'Allergens', 'Allergene', 'Alergénios'],
  manque_nom: ['Il manque votre prénom : le restaurant s’en sert pour appeler votre commande.', 'Please add your first name: the restaurant uses it to call your order.', 'Bitte Ihren Vornamen angeben, damit die Bestellung aufgerufen werden kann.', 'Falta o seu nome: o restaurante usa-o para chamar a encomenda.'],
  manque_adr: ['Il manque l’adresse de livraison.', 'Please add the delivery address.', 'Bitte die Lieferadresse angeben.', 'Falta a morada de entrega.'],
  manque_nom_r: ['Il manque votre nom.', 'Please add your name.', 'Bitte Ihren Namen angeben.', 'Falta o seu nome.'],
  env_t: ['Il reste à appuyer sur envoyer.', 'Now press send.', 'Jetzt noch auf Senden tippen.', 'Falta carregar em enviar.'],
  env_p: ['Le SMS est prêt dans votre téléphone. La commande est prise en compte quand le restaurant vous répond.', 'The text is ready on your phone. Your order counts once the restaurant replies.', 'Die SMS liegt bereit. Die Bestellung gilt, sobald das Restaurant antwortet.', 'O SMS está pronto. A encomenda conta quando o restaurante responder.'],
  env_re: ['Rouvrir le SMS', 'Open the text again', 'SMS erneut öffnen', 'Reabrir o SMS'],
  env_mod: ['Modifier la commande', 'Change the order', 'Bestellung ändern', 'Alterar a encomenda'],
  qr_t: ['Terminez sur votre téléphone', 'Finish on your phone', 'Am Handy abschließen', 'Termine no telemóvel'],
  qr_p: ['Visez ce code avec l’appareil photo : le SMS s’ouvre déjà écrit. Il reste à l’envoyer.', 'Point your camera at this code: the text opens ready-written. Just send it.', 'Code mit der Kamera scannen: Die SMS öffnet sich fertig geschrieben. Nur noch senden.', 'Aponte a câmara para este código: o SMS abre já escrito. Basta enviar.'],
  qr_ouvrir: ['Ouvrir un SMS ici', 'Open a text here', 'SMS hier öffnen', 'Abrir um SMS aqui'],
  c_t: ['On est combien ?', 'How many are we?', 'Wie viele sind wir?', 'Quantos somos?'],
  c_faim: ['Et on a faim ?', 'And how hungry?', 'Und der Hunger?', 'E a fome?'],
  c_1: ['Un peu', 'A little', 'Ein bisschen', 'Pouca'],
  c_2: ['Normal', 'Normal', 'Normal', 'Normal'],
  c_3: ['Très', 'Very', 'Groß', 'Muita'],
  la: { part: ['La part', 'A slice', 'Ein Stück', 'A fatia'], normale: ['La pizza entière', 'A whole pizza', 'Die ganze Pizza', 'A pizza inteira'], maxi: ['La maxi, huit parts', 'The maxi, eight slices', 'Die Maxi, acht Stücke', 'A maxi, oito fatias'], trois: ['La maxi trois goûts', 'The three-flavour maxi', 'Die Maxi mit drei Sorten', 'A maxi de três sabores'] },
  u: { part: ['la part', 'slice', 'Stück', 'fatia'], normale: ['entière', 'whole', 'ganz', 'inteira'], maxi: ['maxi', 'maxi', 'Maxi', 'maxi'] },
  des: ['dès', 'from', 'ab', 'desde'], allergies: ['Allergies', 'Allergies', 'Allergien', 'Alergias'], al_t: ['Je ne veux pas de…', 'Leave out…', 'Ohne…', 'Sem…'], al_p: ['Touchez ce que vous évitez. La carte se met à jour.', 'Tap what you avoid. The menu updates.', 'Tippen Sie an, was Sie meiden. Die Karte passt sich an.', 'Toque no que evita. A ementa atualiza-se.'], al_glu: ['Toutes les pâtes contiennent du gluten. Allergie sévère : appelez-nous avant de commander.', 'All our dough contains gluten. Severe allergy: call us before ordering.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen.', 'Todas as massas contêm glúten. Alergia grave: ligue antes de encomendar.'],
  tr_t: ['Votre maxi trois goûts', 'Your three-flavour maxi', 'Ihre Maxi mit drei Sorten', 'A sua maxi de três sabores'], tr_p: ['Choisissez trois pizzas dans la liste.', 'Choose three pizzas from the list.', 'Wählen Sie drei Pizzen aus der Liste.', 'Escolha três pizzas da lista.'], tr_n: [n => n === 1 ? 'Encore un goût' : `Encore ${n === 3 ? 'trois' : 'deux'} goûts`, n => n === 1 ? 'One more flavour' : `${n === 3 ? 'Three' : 'Two'} more flavours`, n => n === 1 ? 'Noch eine Sorte' : `Noch ${n === 3 ? 'drei' : 'zwei'} Sorten`, n => n === 1 ? 'Falta um sabor' : `Faltam ${n === 3 ? 'três' : 'dois'} sabores`],
  b_ajc: ['Ajouter à ma commande', 'Add to my order', 'Zur Bestellung', 'Juntar à encomenda'], voir_cmd: ['Voir la commande', 'See the order', 'Zur Bestellung', 'Ver a encomenda'], valider: ['Valider la commande', 'Check out', 'Bestellung abschließen', 'Finalizar a encomenda'], rec_vide: ['Touchez une pizza pour commencer.', 'Tap a pizza to start.', 'Tippen Sie auf eine Pizza.', 'Toque numa pizza para começar.'], n_cmd2: ['Commande', 'Order', 'Bestellung', 'Encomenda'],
  midi: ['Le midi', 'Lunch', 'Mittags', 'Almoço'], jour: ['En journée', 'Daytime', 'Tagsüber', 'Durante o dia'], soir: ['Le soir', 'Evening', 'Abends', 'À noite'], moitie: ['Au comptoir, moitié Numana, moitié Evandro', 'On the counter, half Numana, half Evandro', 'An der Theke, halb Numana, halb Evandro', 'No balcão, metade Numana, metade Evandro'], moitie2: ['Au comptoir, moitié Mortadella, moitié Parma', 'On the counter, half Mortadella, half Parma', 'An der Theke, halb Mortadella, halb Parma', 'No balcão, metade Mortadella, metade Parma'], seule: ['La vraie, photographiée sur place', 'The real one, photographed on site', 'Die echte, vor Ort fotografiert', 'A verdadeira, fotografada no local'], tel12: ['Plus de douze ? Appelez-nous.', 'More than twelve? Call us.', 'Mehr als zwölf? Rufen Sie uns an.', 'Mais de doze? Ligue-nos.'],
  resa_ph: [(p, j, h) => `Une table pour ${p}, ${j} à ${h}.`, (p, j, h) => `A table for ${p}, ${j} at ${h}.`, (p, j, h) => `Ein Tisch für ${p}, ${j} um ${h}.`, (p, j, h) => `Uma mesa para ${p}, ${j} às ${h}.`],
  couper: ['Couper', 'Cut', 'Schneiden', 'Cortar'], entiere2: ['Une pizza entière', 'A whole pizza again', 'Wieder eine ganze Pizza', 'Outra pizza inteira'], cp: [['pizza entière, moitié Mortadella, moitié Parma', 'moitiés. Encore !', 'morceaux. Encore !', p => `parts à ${p}. Touchez-en une.`], ['whole pizza, half Mortadella, half Parma', 'halves. Again!', 'pieces. Again!', p => `slices at ${p} each. Tap one.`], ['ganze Pizza, halb Mortadella, halb Parma', 'Hälften. Noch einmal!', 'Teile. Noch einmal!', p => `Stücke zu ${p}. Tippen Sie eines an.`], ['pizza inteira, metade Mortadella, metade Parma', 'metades. Outra vez!', 'pedaços. Outra vez!', p => `fatias a ${p}. Toque numa.`]],
  h_formats: ['Choisissez votre taille', 'Pick your size', 'Wählen Sie Ihre Größe', 'Escolha o tamanho'],
  la_pizza: ['La pizza', 'The pizza', 'Die Pizza', 'A pizza'], voir_cote: ['Voir sur la côte', 'See it on the coast', 'An der Küste zeigen', 'Ver na costa'], une_autre: ['Une autre', 'Another one', 'Eine andere', 'Outra'], plan_c: ['Plan illustré de la côte du Conero', 'Illustrated map of the Conero coast', 'Illustrierte Karte der Conero-Küste', 'Mapa ilustrado da costa do Conero'],
  il_manque: ['Il manque votre message, votre nom ou un moyen de vous joindre.', 'Please add your message, your name and a way to reach you.', 'Bitte Nachricht, Namen und Kontakt angeben.', 'Falta a mensagem, o nome ou um contacto.'], apercu: ['Ceci est un aperçu : le message n’est pas parti. Une fois le site en ligne, il arrivera par e-mail.', 'This is a preview: nothing was sent. Once the site is live, messages arrive by email.', 'Dies ist eine Vorschau: Es wurde nichts gesendet. Online kommen Nachrichten per E-Mail an.', 'Isto é uma pré-visualização: nada foi enviado. Com o site online, as mensagens chegam por e-mail.'], envoi: ['Envoi…', 'Sending…', 'Wird gesendet…', 'A enviar…'], envoye_m: ['Message envoyé. Nous vous répondons dès que possible.', 'Message sent. We will reply as soon as we can.', 'Nachricht gesendet. Wir antworten so bald wie möglich.', 'Mensagem enviada. Respondemos logo que possível.'], rate_m: ['Le message n’est pas parti. Envoyez-le par SMS ou appelez-nous.', 'Your message was not sent. Text or call us.', 'Die Nachricht wurde nicht gesendet. Schreiben Sie eine SMS oder rufen Sie an.', 'A mensagem não foi enviada. Envie um SMS ou ligue-nos.'],
  titres: { accueil: ['Al Taglio, la côte du Conero à la part', 'Al Taglio, the Conero coast by the slice', 'Al Taglio, die Conero-Küste im Stück', 'Al Taglio, a costa do Conero à fatia'], carte: ['La carte', 'Menu', 'Speisekarte', 'Ementa'], commande: ['Votre commande', 'Your order', 'Ihre Bestellung', 'A sua encomenda'], reserver: ['Réserver une table', 'Book a table', 'Tisch reservieren', 'Reservar mesa'], conero: ['Le Conero', 'Conero', 'Der Conero', 'O Conero'], lieu: ['Le lieu', 'The place', 'Das Lokal', 'O espaço'], venir: ['Horaires et adresse', 'Hours and address', 'Öffnungszeiten und Adresse', 'Horário e morada'] }
};
const FRANCAIS = {}; $$('[data-t]').forEach(e => FRANCAIS[e.dataset.t] = e.textContent);
const T = k => TX[k] ? tr(TX[k]) : LANGUE === 'fr' ? FRANCAIS[k] : TR[k][LANGUES.indexOf(LANGUE) - 1];
const P = id => CARTE.find(p => p.id === id), img = id => IMG('pizzas/' + id), $S = s => `<svg class="i"><use href="#i-${s}"/></svg>`, bor = (x, a, b) => Math.min(b, Math.max(a, x));
const POLI = { fr: n => n === 1 ? '1 personne' : n + NB + 'personnes', en: n => n === 1 ? '1 person' : n + ' people', de: n => n === 1 ? '1 Person' : n + ' Personen', pt: n => n === 1 ? '1 pessoa' : n + ' pessoas' };
/* sept pizzas portent le nom d'un lieu de la côte du Conero */
const COTE = {
  anconetana: ['« D’Ancône », la capitale des Marches et son grand port.', '“From Ancona”, the capital of the Marche and its great port.', '„Aus Ancona“, der Hauptstadt der Marken mit ihrem großen Hafen.', '«De Ancona», capital das Marcas e do seu grande porto.'],
  'monte-conero': ['572 mètres de forêt qui tombent droit dans l’Adriatique.', '572 metres of forest falling straight into the Adriatic.', '572 Meter Wald, die steil in die Adria abfallen.', '572 metros de floresta a cair a pique no Adriático.'],
  'due-sorelle': ['« Les deux sœurs », deux rochers blancs côte à côte dans l’eau.', '“The two sisters”, two white rocks side by side in the sea.', '„Die zwei Schwestern“, zwei weiße Felsen im Meer.', '«As duas irmãs», dois rochedos brancos lado a lado no mar.'],
  sirolo: ['Un village perché sur la falaise, face à l’Adriatique.', 'A village perched on the cliff above the Adriatic.', 'Ein Dorf auf der Klippe über der Adria.', 'Uma aldeia no alto da falésia, sobre o Adriático.'],
  numana: ['Un petit port et des plages, au pied du mont Conero.', 'A small harbour and beaches below Monte Conero.', 'Ein kleiner Hafen und Strände am Fuß des Monte Conero.', 'Um pequeno porto e praias aos pés do Monte Conero.'],
  castelfidardo: ['La ville de l’accordéon, sur une colline près de la mer.', 'The accordion town, on a hill near the sea.', 'Die Stadt des Akkordeons, auf einem Hügel nahe am Meer.', 'A cidade do acordeão, numa colina perto do mar.'],
  loreto: ['Une colline et sa basilique, au bout de la côte.', 'A hill and its basilica, at the end of the coast.', 'Ein Hügel mit Basilika am Ende der Küste.', 'Uma colina e a sua basílica, no fim da costa.']
};
/* les vraies photos prises au restaurant : image, cadrage, légende */
const VRAI = { numana: [IMG('photos/numana'), '60% 78%', 'moitie'], evandro: [IMG('photos/numana'), '40% 12%', 'moitie'], mortadella: [IMG('photos/comptoir-detail'), '30% 20%', 'moitie2'], parma: [IMG('photos/comptoir-detail'), '80% 80%', 'moitie2'], tonno: [IMG('photos/tonno'), '50% 60%', 'seule'] };
const AU_COMPTOIR = [['numana', 'evandro'], ['mortadella', 'parma'], ['tonno']];
/* un secteur de pizza : image masquée entre deux angles */
const sec = (src, a, n, extra = '') => `<img class="sec" src="${src}" alt="" width="520" height="520" style="--a:${a}deg;--n:${n}deg;${extra}">`;
const disque = x => x.k === 'trois' ? x.ids.map((d, i) => sec(img(d), i * 120, 120)).join('') : x.k === 'part' ? sec(img(x.ids[0]), -22.5, 45, 'transform:translateY(34%) scale(1.6);') : `<img src="${img(x.ids[0])}" alt="" width="520" height="520">`;
const pas = (q, attr, nom) => `<div class="pas" ${attr}><button type="button" data-d="-1" aria-label="${T('retirer')} ${esc(nom)}">${$S('moins')}</button><output>${q}</output><button type="button" data-d="1" aria-label="${T('ajouter')} ${esc(nom)}">${$S('plus')}</button></div>`;
const croix = () => `<button class="x" data-x aria-label="${T('fermer')}">${$S('croix')}</button>`;

/* ---------- les pages, chacune à sa vraie adresse ---------- */
const PAGES = { accueil: 'index.html', carte: 'carte.html', conero: 'conero.html', lieu: 'lieu.html', commande: 'commande.html', reserver: 'reserver.html', venir: 'venir.html' }, PARENT = { conero: 'accueil', lieu: 'venir' }, hauteur = {};
const enLigne = /^https?:$/.test(location.protocol) && !APERCU; let page = $('[data-page].active').dataset.page;
const titrer = () => { document.title = tr(TX.titres[page]) + (page === 'accueil' ? '' : ' | Al Taglio Luxembourg'); };
const depuisAdresse = () => enLigne ? Object.keys(PAGES).find(k => location.pathname.endsWith('/' + PAGES[k]) || location.pathname.endsWith('/' + k)) || 'accueil' : PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'accueil';
function montrer(p, focus, apres) {
  const f = () => {
    if (p !== page) hauteur[page] = scrollY; page = p; $$('[data-page]').forEach(s => s.classList.toggle('active', s.dataset.page === p));
    $$('.menu a,.commande-haut').forEach(a => a.dataset.aller === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $$('.onglets a').forEach(a => a.dataset.aller === (PARENT[p] || p) ? a.setAttribute('aria-current', p === a.dataset.aller ? 'page' : 'true') : a.removeAttribute('aria-current'));
    scrollTo({ top: p === 'carte' ? hauteur.carte || 0 : 0, behavior: 'instant' }); if (focus || !enLigne) titrer(); cacherMot(); if (p === 'commande') peindreQuand(); for (const f of [cmd, resa]) f.elements.nom.value ||= memoire.lire('nom') || ''; mesurer(); if (focus) $('[data-page].active h1').focus({ preventScroll: true });
  };
  if (document.startViewTransition && focus && !calme()) { const v = document.startViewTransition(f); v.ready.catch(() => { }); v.finished.catch(() => { }); v.updateCallbackDone.then(() => apres?.(), () => { }); } else { f(); apres?.(); }
}
function aller(p, apres) {
  $$('dialog[open]').forEach(d => d.close()); if (p === page) { apres ? apres() : scrollTo({ top: 0, behavior: calme() ? 'instant' : 'smooth' }); return; }
  try { history.pushState({ p }, '', enLigne ? PAGES[p] : '#' + p); } catch { } montrer(p, true, apres);
}
document.addEventListener('click', e => { const a = e.target.closest?.('[data-aller]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); aller(a.dataset.aller); });
addEventListener('popstate', e => { if (!e.state && location.hash === '#contenu') return; $$('dialog[open]').forEach(d => d.close()); const p = depuisAdresse(); if (p !== page) montrer(p, true); });
try { history.scrollRestoration = 'manual'; } catch { }

/* ---------- la commande ---------- */
let boite = (memoire.lire('boite') || []).filter(x => x && x.q > 0 && x.ids?.every(P) && ['part', 'normale', 'maxi', 'trois'].includes(x.k)), format = 'part';
const cle = (k, ids) => k + ':' + ids.join('+'), prix1 = x => x.k === 'trois' ? PRIX_TROIS_GOUTS : P(x.ids[0])[x.k], total = () => boite.reduce((s, x) => s + prix1(x) * x.q, 0), nb = () => boite.reduce((s, x) => s + x.q, 0), combien = id => boite.filter(x => x.ids.includes(id)).reduce((s, x) => s + x.q, 0);
const nomLigne = x => x.k === 'trois' ? T('r_trio') : P(x.ids[0]).nom, detail = x => x.k === 'trois' ? x.ids.map(d => P(d).nom).join(', ') : tr(TX.prix_en[x.k]);
function mettre(k, ids, d) {
  const c = cle(k, ids); let x = boite.find(y => cle(y.k, y.ids) === c); if (!x) { if (d < 0) return; x = { k, ids, q: 0 }; boite.push(x); } x.q = Math.min(40, x.q + d); if (x.q < 1) boite = boite.filter(y => y !== x);
  memoire.ecrire('boite', boite); envoye = false; peindreCommande();
}
function peindreCommande() {
  const n = nb(), t = euro(total()); $('[data-vide]').hidden = n > 0; $('[data-commande]').hidden = !n || envoye; $('[data-envoye]').hidden = !envoye || !n;
  $('[data-lignes]').innerHTML = boite.map((x, i) => `<li><span class="mini-d">${disque(x)}</span><div><b>${nomLigne(x)}</b><span>${detail(x)}</span></div>${pas(x.q, `data-l="${i}"`, nomLigne(x))}<strong>${euro(prix1(x) * x.q)}</strong></li>`).join('');
  $$('[data-total],[data-total2]').forEach(e => e.textContent = t); $$('[data-nb]').forEach(e => { e.hidden = !n; e.textContent = n; });
  const o = $('.o-cmd'); o.classList.toggle('plein', n > 0); $('[data-o-cmd]').innerHTML = n ? `<span class="sr">${T('n_cmd2')} : </span>${t}` : T('n_cmd2');
  $('[data-recap]').innerHTML = `<h2 id="h-recap">${T('h_commande')}</h2>` + (n ? `<ul class="lignes">${boite.map((x, i) => `<li><div><b>${nomLigne(x)}</b><span>${detail(x)}</span></div>${pas(x.q, `data-l="${i}"`, nomLigne(x))}<strong>${euro(prix1(x) * x.q)}</strong></li>`).join('')}</ul><p class="total"><span>${T('total')}</span><strong>${t}</strong></p><a class="btn rouge grand" href="commande.html" data-aller="commande">${T('valider')}</a>` : `<p>${T('rec_vide')}</p>`);
  $$('[data-liste] [data-voir]').forEach(majLigne); peindreTicket(); peindreRefaire();
}
const surLigne = (e, z) => { const b = e.target.closest('[data-d]'); if (!b) return; const i = +b.closest('[data-l]').dataset.l, d = b.dataset.d, x = boite[i]; mettre(x.k, x.ids, +d); ($(`[data-l="${i}"] [data-d="${d}"]`, z) || $('button,a', z))?.focus({ preventScroll: true }); };
$('[data-lignes]').addEventListener('click', e => surLigne(e, $('[data-lignes]'))); $('[data-recap]').addEventListener('click', e => surLigne(e, $('[data-recap]')));
/* un mot de confirmation après chaque ajout */
let minuteur = 0; const cacherMot = () => { $('[data-mot]').hidden = true; clearTimeout(minuteur); };
function dire(t) { const m = $('[data-mot]'); m.innerHTML = `<span>${$S('ok')}${esc(t)}</span><a href="commande.html" data-aller="commande">${T('voir_cmd')}</a>`; m.hidden = false; clearTimeout(minuteur); minuteur = setTimeout(cacherMot, 5000); }

/* ---------- la carte ---------- */
const F = { q: '', envie: 'toutes', evite: new Set() }, plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENVIES = { toutes: () => true, veg: vegetarienne, rosse: p => p.ing.includes('tomate'), bianche: p => !p.ing.includes('tomate'), mer: p => p.ing.some(k => ['anchois', 'thon', 'crevettes', 'saumon', 'mer'].includes(k)) };
const visibles = () => { const q = plat(F.q.trim()).split(/[\s,]+/).filter(Boolean); return CARTE.filter(p => { const t = plat([p.nom, ...LANGUES.map(l => nomsIng(p, l))].join(' ')); return ENVIES[F.envie](p) && !p.al.some(a => F.evite.has(a)) && q.every(m => t.includes(m) || (m.length > 3 && m.endsWith('s') && t.includes(m.slice(0, -1)))); }); };
const prixLigne = p => ['part', 'normale', 'maxi'].filter(k => p[k] != null).map(k => `<span><b>${euro(p[k])}</b> ${tr(TX.u[k])}</span>`).join('');
function peindreListe() {
  const V = visibles(); $('[data-liste]').innerHTML = V.map(p => `<li><button data-voir="${p.id}"><img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy"><span class="tx"><b class="nom">${p.nom}</b><span class="ing">${nomsIng(p)}</span><span class="px">${prixLigne(p)}</span></span><span class="plus"></span></button></li>`).join('');
  $$('[data-liste] [data-voir]').forEach(majLigne); const i = $('[data-indice]'), f = F.q || F.envie !== 'toutes' || F.evite.size; i.hidden = !f; i.innerHTML = f ? `${V.length ? { fr: `${V.length} pizza${V.length > 1 ? 's' : ''} sur 25`, en: `${V.length} of 25 pizzas`, de: `${V.length} von 25 Pizzen`, pt: `${V.length} de 25 pizzas` }[LANGUE] : T('aucune')} <button class="lien" data-effacer>${T('effacer')}</button>` : '';
}
function majLigne(b) { const n = combien(b.dataset.voir), s = $('.plus', b); s.classList.toggle('pris', n > 0); s.innerHTML = n ? n : $S('plus'); }
function peindreEnvies() { $('[data-envies]').innerHTML = `<button data-allergies aria-pressed="${F.evite.size > 0}" aria-haspopup="dialog">${$S('filtre')}${T('allergies')}${F.evite.size ? ' ' + F.evite.size : ''}</button>` + Object.keys(ENVIES).map(k => `<button data-e="${k}" aria-pressed="${F.envie === k}">${T(k)}</button>`).join(''); }
$('[data-cherche]').addEventListener('input', e => { F.q = e.target.value; peindreListe(); });
$('[data-envies]').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('allergies' in b.dataset) return ouvrirAllergies(); F.envie = b.dataset.e; const x = $('[data-envies]').scrollLeft; peindreEnvies(); $('[data-envies]').scrollLeft = x; $(`[data-e="${F.envie}"]`).focus({ preventScroll: true }); peindreListe(); };
const auHasard = () => { const V = visibles(), R = V.length > 1 ? V.filter(p => p.id !== Q.id) : V.length ? V : CARTE; voir(R[Math.floor(Math.random() * R.length)].id, true); };
$('[data-hasard]').onclick = auHasard;
$('[data-indice]').onclick = e => { if (!e.target.closest('[data-effacer]')) return; F.q = ''; F.envie = 'toutes'; F.evite.clear(); $('[data-cherche]').value = ''; peindreEnvies(); peindreListe(); };
document.addEventListener('click', e => { const b = e.target.closest?.('[data-voir]'); if (b) voir(b.dataset.voir); });

/* ---------- la fiche d'une pizza : tout se choisit ici ---------- */
const fiche = $('[data-fiche]'), Q = { id: null, k: 'part', q: 1 };
function voir(id, hasard) { Q.hasard = hasard; const p = P(id); Q.id = id; Q.q = 1; Q.k = p[format] == null ? 'normale' : format; peindreFiche(); if (!fiche.open) fiche.showModal(); $('.corps', fiche).scrollTop = 0; }
function peindreFiche() {
  const p = P(Q.id), v = VRAI[p.id];
  fiche.innerHTML = `${croix()}<div class="corps deux-f"><figure class="${v ? 'photo' : 'dessin'}">${v ? `<img src="${v[0]}" alt="" style="object-position:${v[1]}"><figcaption>${T(v[2])}</figcaption>` : `<img src="${img(p.id)}" alt="" width="520" height="520">`}</figure><div class="f-tx"><h2 id="fi-nom">${p.nom}</h2><p>${nomsIng(p)}.</p>${COTE[p.id] ? `<p class="cote-n">${tr(COTE[p.id])}</p>` : ''}${COTE[p.id] && page !== 'conero' ? `<button class="lien" data-cote="${p.id}">${T('voir_cote')}</button>` : ''}${Q.hasard ? `<button class="lien" data-encore>${$S('des')}${T('une_autre')}</button>` : ''}<p class="al">${T('allerg')} : ${p.al.map(a => tr(ALLERGENES[a])).join(', ')}</p><div class="formats" role="radiogroup" aria-label="${T('h_formats')}">${['part', 'normale', 'maxi'].map(k => p[k] == null ? `<p class="mini">${T('pas_part')}</p>` : `<label><input type="radio" name="fo" value="${k}" ${Q.k === k ? 'checked' : ''}><span>${tr(TX.prix_en[k])}<b>${euro(p[k])}</b></span></label>`).join('')}</div></div></div><div class="pied">${pas(Q.q, 'data-q', p.nom)}<button class="btn rouge grand" data-ok></button></div>`; majFiche();
}
const majFiche = () => { $('[data-ok]', fiche).innerHTML = `<span>${T('ajouter')}</span><strong>${euro(P(Q.id)[Q.k] * Q.q)}</strong>`; $('output', fiche).textContent = Q.q; $('[data-d="-1"]', fiche).disabled = Q.q < 2; };
fiche.addEventListener('change', e => { if (e.target.name === 'fo') { Q.k = format = e.target.value; majFiche(); } });
fiche.addEventListener('click', e => { const co = e.target.closest('[data-cote]'); if (co) { const id = co.dataset.cote; aller('conero', () => setTimeout(() => viser(id), 60)); return; } if (e.target.closest('[data-encore]')) { auHasard(); $('[data-encore]', fiche)?.focus(); return; } const d = e.target.closest('[data-d]'); if (d) { Q.q = bor(Q.q + +d.dataset.d, 1, 40); majFiche(); } if (e.target.closest('[data-ok]')) { const p = P(Q.id); mettre(Q.k, [Q.id], Q.q); fiche.close(); dire(`${Q.q} × ${p.nom}`); } });
document.addEventListener('click', e => { const d = e.target.closest?.('dialog.feuille'); if (d && (e.target === d || e.target.closest('[data-x]'))) d.close(); });

/* ---------- maxi trois goûts ---------- */
const dt = $('[data-dtrio]'); let trio = [];
function ouvrirTrio() { trio = []; dt.innerHTML = `${croix()}<div class="corps"><div class="t-tete"><span class="d-trio" data-t-disque></span><div><h2 id="tr-t">${T('tr_t')}</h2><p data-t-noms></p></div></div><ul class="choix-l">${CARTE.map(p => `<li><button data-g="${p.id}" aria-pressed="false"><img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy"><span class="tx"><b class="nom">${p.nom}</b><span class="ing">${nomsIng(p)}</span></span><span class="coche">${$S('ok')}</span></button></li>`).join('')}</ul></div><div class="pied"><button class="btn rouge grand" data-ok></button></div>`; majTrio(); dt.showModal(); $('.corps', dt).scrollTop = 0; }
function majTrio() {
  $('[data-t-disque]').innerHTML = [0, 1, 2].map(i => trio[i] ? sec(img(trio[i]), i * 120, 120) : `<i style="--a:${i * 120}deg">${''}</i>`).join(''); $('[data-t-noms]').textContent = trio.length ? trio.map(i => P(i).nom).join(', ') : T('tr_p');
  $$('[data-g]', dt).forEach(b => { const s = trio.includes(b.dataset.g); b.setAttribute('aria-pressed', s); b.disabled = !s && trio.length === 3; }); const o = $('[data-ok]', dt), r = 3 - trio.length; o.disabled = r > 0; o.innerHTML = `<span>${r ? tr(TX.tr_n)(r) : T('b_ajc')}</span><strong>${euro(PRIX_TROIS_GOUTS)}</strong>`;
}
dt.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { const g = b.dataset.g; trio = trio.includes(g) ? trio.filter(x => x !== g) : [...trio, g].slice(0, 3); majTrio(); } if (e.target.closest('[data-ok]')) { mettre('trois', [...trio], 1); dt.close(); dire(`1 × ${T('r_trio').toLowerCase()}`); } });
$('[data-ouvrir-trio]').onclick = ouvrirTrio;

/* ---------- on est combien ? la commande se compose toute seule ---------- */
/* une maxi fait huit parts ; les végétariens ont d'abord leur compte, le reste varie au maximum */
const da = $('[data-dtablee]'), hasardFixe = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const C = { n: 4, v: 0, f: 3, g: 1 }, melange = (L, g) => L.map((x, i) => [hasardFixe(g * 53 + i * 7.3 + x.n), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function composer() {
  const parts = C.n * C.f, M = Math.floor(parts / 8), r = parts - M * 8, dispo = CARTE.filter(p => p.part != null), veg = melange(dispo.filter(vegetarienne), C.g), autres = melange(C.v ? dispo.filter(p => !vegetarienne(p)) : dispo, C.g + 9), L = []; let du = C.v * C.f, iv = 0, ia = 0;
  const goute = poids => { if (du > .01 || C.v >= C.n) { du -= poids; return veg[iv++ % veg.length].id; } return autres[ia++ % autres.length].id; };
  for (let i = 0; i < M; i++) L.push({ k: 'trois', ids: [goute(8 / 3), goute(8 / 3), goute(8 / 3)], q: 1 });
  for (let i = 0; i < r; i++) { const id = goute(1), x = L.find(y => y.k === 'part' && y.ids[0] === id); x ? x.q++ : L.push({ k: 'part', ids: [id], q: 1 }); }
  return { L, parts, prix: L.reduce((s, x) => s + prix1(x) * x.q, 0) };
}
function peindreTablee() {
  C.v = Math.min(C.v, C.n); const R = C.R = composer(), par = euro(Math.round(R.prix / C.n * 10) / 10), y = $('.corps', da)?.scrollTop || 0;
  da.innerHTML = `${croix()}<div class="corps"><h2 id="ta-t">${T('c_t')}</h2><div class="q en-ligne"><span>${T('t_pers')}</span>${pas(C.n, 'data-n="n"', T('t_pers'))}</div><div class="q en-ligne"><span>${T('t_veg')}</span>${pas(C.v, 'data-n="v"', T('t_veg'))}</div><div class="q"><span>${T('c_faim')}</span><div class="choix">${[[2, 'c_1'], [3, 'c_2'], [4, 'c_3']].map(([v, k]) => `<label><input type="radio" name="faim" value="${v}" ${C.f === v ? 'checked' : ''}><span>${T(k)}</span></label>`).join('')}</div></div><ul class="lignes propose">${R.L.map(x => `<li><span class="mini-d">${disque(x)}</span><div><b>${x.q > 1 ? x.q + ' × ' : ''}${nomLigne(x)}</b><span>${detail(x)}</span></div><strong>${euro(prix1(x) * x.q)}</strong></li>`).join('')}</ul><button class="lien" data-autre>${$S('des')}${T('b_autre')}</button><p class="total"><span>${{ fr: `${R.parts} parts, environ ${par} par personne`, en: `${R.parts} slices, about ${par} each`, de: `${R.parts} Stücke, rund ${par} pro Person`, pt: `${R.parts} fatias, cerca de ${par} por pessoa` }[LANGUE]}</span><strong>${euro(R.prix)}</strong></p></div><div class="pied"><button class="btn rouge grand" data-ok><span>${T('b_ajc')}</span></button></div>`; $('.corps', da).scrollTop = y;
}
$('[data-ouvrir-tablee]').onclick = () => { peindreTablee(); da.showModal(); $('.corps', da).scrollTop = 0; };
da.addEventListener('change', e => { if (e.target.name === 'faim') { C.f = +e.target.value; peindreTablee(); $('[name=faim]:checked', da).focus({ preventScroll: true }); } });
da.addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (d) { const k = d.parentElement.dataset.n; C[k] = bor(C[k] + +d.dataset.d, k === 'n' ? 1 : 0, k === 'n' ? 40 : C.n); peindreTablee(); $(`[data-n=${k}] [data-d="${d.dataset.d}"]`, da).focus({ preventScroll: true }); } if (e.target.closest('[data-autre]')) { C.g++; peindreTablee(); $('[data-autre]', da).focus({ preventScroll: true }); } if (e.target.closest('[data-ok]')) { C.R.L.forEach(x => mettre(x.k, x.ids, x.q)); aller('commande'); } });

/* ---------- allergies ---------- */
const dg = $('[data-dallergies]');
function ouvrirAllergies() { peindreAllergies(); dg.showModal(); }
function peindreAllergies() { const n = visibles().length; dg.innerHTML = `${croix()}<div class="corps"><h2 id="al-t">${T('al_t')}</h2><p>${T('al_p')}</p><div class="puces larges" role="group">${[7, 8, 4, 2, 14, 3].map(a => `<button data-a="${a}" aria-pressed="${F.evite.has(a)}">${tr(ALLERGENES[a])}</button>`).join('')}</div><p class="mini">${T('al_glu')}</p></div><div class="pied"><button class="btn rouge grand" data-x>${{ fr: `Voir ${n} pizza${n > 1 ? 's' : ''}`, en: `See ${n} pizza${n === 1 ? '' : 's'}`, de: `${n} Pizz${n === 1 ? 'a' : 'en'} zeigen`, pt: `Ver ${n} pizza${n === 1 ? '' : 's'}` }[LANGUE]}</button></div>`; }
dg.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = +b.dataset.a; F.evite.has(a) ? F.evite.delete(a) : F.evite.add(a); peindreAllergies(); $(`[data-a="${a}"]`, dg).focus({ preventScroll: true }); peindreEnvies(); peindreListe(); });

/* ---------- jours et heures ---------- */
/* après minuit, on est encore sur le service de la veille */
const service = () => { const h = horloge(), v = etat(h).veille; return { t: v ? jourPlus(h, -1) : h, min: v ? h.min + 1440 : h.min }; };
const jourN = n => jourPlus(service().t, n), creneaux = (n, pas, avant, delai) => { const s = service(); return HORAIRES[jourN(n).js].flatMap(([d, f]) => { const L = []; for (let m = d; m <= f - avant; m += pas) if (n || m >= s.min + delai) L.push(m); return L; }); };
const nomDate = (n, l = LANGUE) => { const j = jourN(n), c = n - (etat().veille ? 1 : 0); if (c < 2) return T(c < 0 ? 'nuit' : c ? 'demain' : 'auj'); const s = new Intl.DateTimeFormat(LOCALE[l], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(j.a, j.m - 1, j.j))); return l === 'fr' ? s.replace(/ 1 /, ' 1er ') : s; };
const dateFr = n => { const j = jourN(n); return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(j.a, j.m - 1, j.j))).replace(/ 1 /, ' 1er '); };
/* dans le message, une heure après minuit ne doit laisser aucun doute sur la date */
const quandFr = (n, m) => { const h = heureL(m, 'fr'); if (m < 1440) return `${n ? dateFr(n) : 'aujourd’hui'} à ${h}`; return n ? `dans la nuit du ${dateFr(n)} au ${dateFr(n + 1)}, à ${h}` : `cette nuit à ${h}`; };
const heureL = (m, l = LANGUE) => heure(m, l) + (m >= 1440 + 60 && l !== 'en' ? ' ' + { fr: 'du matin', de: 'morgens', pt: 'da manhã' }[l] : '');
const cmd = $('[data-commande]'), S = { service: 'emporter', paie: 'comptoir' }; let envoye = false;
function peindreQuand() {
  const j = $('[data-jour]'), h = $('[data-h-cmd]'), jv = j.value, hv = h.value, e = etat(), vite = e.ouvert && e.reste >= REGLAGES.preparation, J = [0, 1, 2, 3, 4, 5, 6].filter(n => creneaux(n, 15, 15, REGLAGES.preparation).length || (!n && vite));
  j.innerHTML = J.map(n => `<option value="${n}">${nomDate(n)}</option>`).join(''); if (J.includes(+jv) && jv) j.value = jv; const n = +j.value, L = creneaux(n, 15, 15, REGLAGES.preparation);
  h.innerHTML = (n === 0 && vite ? `<option value="asap">${T('asap')}</option>` : '') + L.map(m => `<option value="${m}">${heureL(m)}</option>`).join(''); if ([...h.options].some(o => o.value === hv)) h.value = hv;
}
function peindreChoix() {
  const R = (nom, L, v) => L.map(k => `<label><input type="radio" name="${nom}" value="${k}" ${v === k ? 'checked' : ''}><span>${T(k)}</span></label>`).join('');
  $('[data-service]').innerHTML = R('service', ['emporter', 'place', ...(REGLAGES.livraison ? ['livraison'] : [])], S.service); $('[data-paie]').innerHTML = R('paie', ['comptoir', 'lien'], S.paie) + `<p class="mini" ${S.paie === 'lien' ? '' : 'hidden'}>${T('p_lien')}</p>`; $('[data-bloc-paie]').hidden = !REGLAGES.paiementLien; $('[data-champ-adresse]').hidden = S.service !== 'livraison';
}
/* le message part toujours en français : c'est la cuisine qui le lit */
function message() {
  const f = cmd.elements, FR = { part: q => q > 1 ? 'parts' : 'part', normale: q => q > 1 ? 'entières' : 'entière', maxi: q => q > 1 ? 'maxis' : 'maxi' }, h = f.heure.value, n = +f.jour.value || 0;
  return ['Bonjour Al Taglio, une commande :', ...boite.map(x => x.k === 'trois' ? `${x.q} x maxi 3 goûts : ${x.ids.map(d => P(d).nom).join(' / ')}` : `${x.q} ${FR[x.k](x.q)} ${P(x.ids[0]).nom}`), `Total carte : ${euro(total(), 'fr').replace(NB, ' ')}`, '', `${{ emporter: 'À emporter', place: 'Sur place', livraison: 'En livraison' }[S.service]}, ${h === 'asap' || !h ? 'dès que possible' : quandFr(n, +h)}`, S.service === 'livraison' ? 'Adresse : ' + f.adresse.value.trim() : null, REGLAGES.paiementLien ? 'Paiement : ' + (S.paie === 'lien' ? 'par lien, merci de me l’envoyer' : S.service === 'livraison' ? 'à la livraison' : 'au comptoir') : null, f.note.value.trim() ? 'Note : ' + f.note.value.trim() : null, 'Nom : ' + (f.nom.value.trim() || '…'), LANGUE !== 'fr' ? 'Langue du client : ' + { en: 'anglais', de: 'allemand', pt: 'portugais' }[LANGUE] : null].filter(x => x !== null).join('\n').replaceAll(NB, ' ');
}
const peindreTicket = () => { $('[data-ticket]').textContent = message(); $('[data-copier-ticket]').textContent = T('b_cticket'); };
cmd.addEventListener('input', e => { if (e.target.name === 'service') { S.service = e.target.value; $('[data-champ-adresse]').hidden = S.service !== 'livraison'; } if (e.target.name === 'paie') { S.paie = e.target.value; $('[data-paie] .mini').hidden = S.paie !== 'lien'; } if (e.target.name === 'jour') peindreQuand(); if (e.target.name === 'nom') { memoire.ecrire('nom', e.target.value); $('[data-alerte]').hidden = true; } peindreTicket(); });
const tactile = () => matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/i.test(navigator.userAgent);
cmd.onsubmit = e => {
  e.preventDefault(); peindreQuand(); const f = cmd.elements, al = $('[data-alerte]'), m = !f.nom.value.trim() ? ['nom', 'manque_nom'] : S.service === 'livraison' && !f.adresse.value.trim() ? ['adresse', 'manque_adr'] : null; al.hidden = !m; if (m) { al.textContent = T(m[1]); f[m[0]].focus(); return; }
  const txt = message(), fini = () => { envoye = true; peindreEnvoye(txt); peindreCommande(); scrollTo({ top: 0, behavior: 'instant' }); }; memoire.ecrire('derniere', boite); if (tactile()) { fini(); envoyerSms(txt); } else qr(txt, fini);
};
function peindreEnvoye(txt) { $('[data-envoye]').innerHTML = `<h2>${T('env_t')}</h2><p>${T('env_p')}</p><p class="gestes"><a class="btn rouge" href="${esc(sms(txt))}">${T('env_re')}</a>${REGLAGES.whatsapp ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${LIEU.tel.slice(1)}?text=${encodeURIComponent(txt)}">WhatsApp</a>` : ''}<a class="btn" href="${LIENS.tel}">${$S('tel')}${LIEU.telAffiche}</a></p><p class="gestes"><button class="lien" data-modifier>${T('env_mod')}</button><button class="lien" data-vider>${tr(['Vider la commande', 'Clear the order', 'Bestellung leeren', 'Esvaziar a encomenda'])}</button></p>`; }
$('[data-envoye]').onclick = e => { if (e.target.closest('[data-modifier]')) { envoye = false; peindreCommande(); } if (e.target.closest('[data-vider]')) { boite = []; envoye = false; memoire.ecrire('boite', boite); peindreCommande(); } };
$('[data-copier-ticket]').onclick = async e => { const b = e.currentTarget; b.textContent = await copier(message()) ? T('copie') : T('b_cticket'); setTimeout(() => b.textContent = T('b_cticket'), 2000); };
/* sur ordinateur, un QR code ouvre le SMS déjà écrit sur le téléphone */
function qr(txt, fait) {
  const d = $('[data-dqr]'); qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; const q = qrcode(0, 'L'); q.addData(`SMSTO:${LIEU.tel}:${txt}`); q.make(); const n = q.getModuleCount(); let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`;
  d.innerHTML = `${croix()}<div class="corps"><h2 id="qr-t">${T('qr_t')}</h2><p>${T('qr_p')}</p><svg class="code" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${n + 6}v${n + 6}H-3z"/><path fill="#17191A" d="${p}"/></svg><p class="gestes"><a class="btn" href="${esc(sms(txt))}">${T('qr_ouvrir')}</a><button class="btn" data-cop>${T('b_cticket')}</button></p></div>`;
  d.showModal(); d.onclose = fait || null; $('[data-cop]', d).onclick = async e => { const b = e.currentTarget; if (await copier(txt)) b.textContent = T('copie'); };
}
/* comme la dernière fois */
const derniere = () => (memoire.lire('derniere') || []).filter(x => x?.ids?.every(P));
function peindreRefaire() { const d = derniere(), b = $('[data-refaire]'); b.hidden = !d.length || nb() > 0; if (!b.hidden) b.innerHTML = `${$S('boite')}<span><b>${tr(['Comme la dernière fois ?', 'Same as last time?', 'Wie beim letzten Mal?', 'Como da última vez?'])}</b><span>${d.map(x => `${x.q} ${nomLigne(x)}`).join(', ')}</span></span>`; }
$('[data-refaire]').onclick = () => { boite = derniere(); memoire.ecrire('boite', boite); envoye = false; peindreCommande(); aller('commande'); };

/* ---------- réserver ---------- */
const resa = $('[data-resa]'), R = { p: 2, j: null, h: null };
function peindreResa() {
  const J = [...Array(14).keys()].filter(n => creneaux(n, 30, 60, 30).length); if (!J.includes(R.j)) { R.j = J[0]; R.h = null; } const H = creneaux(R.j, 30, 60, 30); if (!H.includes(R.h)) R.h = H.find(m => m >= 1170) ?? H.at(-1);
  $('[data-r-p]').innerHTML = pas(R.p, 'data-n="p"', T('t_pers')) + (R.p === 12 ? `<p class="mini">${T('tel12')}</p>` : '');
  const Z = $('[data-r-j]'), x = Z.scrollLeft; Z.innerHTML = J.map(n => { const j = jourN(n), d = new Date(Date.UTC(j.a, j.m - 1, j.j)), c = n - (etat().veille ? 1 : 0), f = o => new Intl.DateTimeFormat(LOCALE[LANGUE], { ...o, timeZone: 'UTC' }).format(d); return `<button type="button" data-v="${n}" aria-pressed="${n === R.j}"><b>${c < 2 ? nomDate(n) : f({ weekday: 'long' }).replace('-feira', '')}</b><span>${f({ day: 'numeric', month: 'short' })}</span></button>`; }).join(''); Z.scrollLeft = x;
  const b = m => `<button type="button" data-v="${m}" aria-pressed="${m === R.h}">${heureL(m).replace(/ ?(du matin|morgens|da manhã)/, '')}</button>`, jour = H.filter(m => m < 1020), soir = H.filter(m => m >= 1020), g = (t, L) => L.length ? `<p>${t}</p><div>${L.map(b).join('')}</div>` : '';
  $('[data-r-h]').innerHTML = g(T(jour.some(m => m > 900) ? 'jour' : 'midi'), jour) + g(T('soir'), soir); majPhrase();
}
const majPhrase = () => { const d = nomDate(R.j); $('[data-phrase]').textContent = tr(TX.resa_ph)(POLI[LANGUE](R.p), LANGUE === 'de' || (LANGUE === 'en' && R.j > 1) ? d : d.charAt(0).toLowerCase() + d.slice(1), heureL(R.h)); };
resa.addEventListener('click', e => {
  const d = e.target.closest('[data-n="p"] [data-d]'), j = e.target.closest('[data-r-j] button'), h = e.target.closest('[data-r-h] button');
  if (d) { R.p = bor(R.p + +d.dataset.d, 1, 12); peindreResa(); $(`[data-n="p"] [data-d="${d.dataset.d}"]`, resa).focus({ preventScroll: true }); } if (j) { R.j = +j.dataset.v; peindreResa(); $(`[data-r-j] [data-v="${R.j}"]`).focus({ preventScroll: true }); } if (h) { R.h = +h.dataset.v; peindreResa(); $(`[data-r-h] [data-v="${R.h}"]`).focus({ preventScroll: true }); }
});
resa.addEventListener('input', () => { $('[data-alerte-resa]').hidden = true; });
resa.onsubmit = e => {
  e.preventDefault(); const n = resa.elements.nom.value.trim(), al = $('[data-alerte-resa]'); al.hidden = !!n; if (!n) { al.textContent = T('manque_nom_r'); resa.elements.nom.focus(); return; } memoire.ecrire('nom', n);
  const txt = `Bonjour Al Taglio, je voudrais réserver une table pour ${POLI.fr(R.p)}, ${quandFr(R.j, R.h)}, au nom de ${n}. Merci de me confirmer.${LANGUE !== 'fr' ? '\nLangue du client : ' + { en: 'anglais', de: 'allemand', pt: 'portugais' }[LANGUE] : ''}`.replaceAll(NB, ' '); tactile() ? envoyerSms(txt) : qr(txt);
};

/* ---------- soleil : il se couche derrière la mer et se lève sur la planche ---------- */
const scene = $('.scene'), soleil = $('.soleil'), tarte = $('.tarte'), fentes = $('.fentes'), roulette = $('.roulette'), bulle = $('.bulle');
const O = [281.2, 306.3], rad = a => a * Math.PI / 180, dir = a => [Math.cos(rad(a)), Math.sin(rad(a))];
const COUPES = [[-89.2, 90.4], [-177.6, 3], [-133.6, 47], [-42.9, 135]], BORDS = [-177.6, -133.6, -89.2, -42.9, 3, 47, 90.4, 135, 182.4];
const PARTS = BORDS.slice(0, 8).map((a, i) => { const b = BORDS[i + 1], m = (a + b) / 2, el = document.createElement('b'), pc = d => { const [x, y] = dir(d); return `${(O[0] + x * 520) / 6}% ${(O[1] + y * 520) / 6}%`; }; el.style.clipPath = `polygon(${O[0] / 6}% ${O[1] / 6}%,${pc(a)},${pc(m)},${pc(b)})`; el.dataset.nom = Math.cos(rad(m)) < 0 ? 'mortadella' : 'parma'; tarte.append(el); return { el, m }; });
let coupes = 0, tour = 0, geo = null, saisi = null, anim = 0;
function mesurer() {
  if (page !== 'accueil') return; const s = scene.getBoundingClientRect(), r = e => { const q = e.getBoundingClientRect(); return { x: q.left - s.left + q.width / 2, y: q.top - s.top + q.height / 2, d: q.width }; };
  geo = { a: r($('.astre')), b: r($('.plateau')) }; geo.fin = Math.max(1, s.top + scrollY + geo.b.y - innerHeight / 2); placer();
}
function placer() {
  if (!geo || page !== 'accueil') return; const p = Math.min(1, Math.max(0, scrollY / geo.fin)), q = p * p * (3 - 2 * p), x = geo.a.x + (geo.b.x - geo.a.x) * q, y = geo.a.y + (geo.b.y - geo.a.y) * p, k = (geo.a.d + (geo.b.d * .9 - geo.a.d) * q) / 600;
  soleil.style.transform = `translate(${x}px,${y}px) scale(${k}) rotate(${(1 - q) * -70}deg)`; soleil.classList.toggle('pret', p > .97);
}
addEventListener('scroll', placer, { passive: true }); addEventListener('resize', mesurer); addEventListener('load', mesurer);
const bout = (k, u) => { const [a, b] = COUPES[k], [x, y] = u < .5 ? dir(a) : dir(b), r = u < .5 ? 300 * (1 - 2 * u) : 300 * (2 * u - 1); return [O[0] + x * r, O[1] + y * r]; };
function roule() {
  if (coupes > 3) return; const [x, y] = bout(coupes, tour), [a] = COUPES[coupes]; roulette.style.transform = `translate(${x}px,${y}px) rotate(${a}deg)`;
  let l = fentes.querySelector('.vive'); if (!l) { l = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); l.classList.add('vive'); l.setAttribute('fill', 'none'); l.setAttribute('stroke', 'rgba(60,25,8,.8)'); l.setAttribute('stroke-width', '1'); l.setAttribute('stroke-linecap', 'round'); fentes.append(l); }
  const pts = [bout(coupes, .04)]; if (tour > .5) pts.push(O); if (tour > .04) pts.push([x, y]); l.setAttribute('points', pts.map(q => q.map(v => (v / 6).toFixed(2)).join(',')).join(' '));
}
function ecarter(sortie) {
  PARTS.forEach((p, i) => { let x = 0, y = 0; const [mx, my] = dir(p.m); for (let k = 0; k < coupes; k++) { const [a, b] = COUPES[k], [ux, uy] = dir((a + b - (b > a ? 0 : 0)) / 2 + 0), d = dir(a), n = [-d[1], d[0]], s = Math.sign(mx * n[0] + my * n[1]); x += n[0] * s * 5.5; y += n[1] * s * 5.5; } if (i === sortie) { x += mx * 44; y += my * 44; } p.el.style.transform = `translate(${x}px,${y}px)`; p.el.classList.toggle('leve', i === sortie); });
}
function fini() {
  coupes++; tour = 0; fentes.querySelector('.vive')?.remove(); ecarter(); compter(); soleil.classList.add('touche');
  if (coupes > 3) { soleil.classList.add('finie', 'mangeable'); $('[data-couper]').textContent = T('entiere2'); } else roule();
}
function jouer(vers, puis) { cancelAnimationFrame(anim); const d0 = tour, t0 = performance.now(), D = calme() ? 1 : 620 * Math.abs(vers - d0) + 60; const f = n => { const u = Math.min(1, (n - t0) / D); tour = d0 + (vers - d0) * (u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2); roule(); u < 1 ? anim = requestAnimationFrame(f) : puis?.(); }; anim = requestAnimationFrame(f); }
function recommencer() { coupes = 0; tour = 0; bulle.hidden = true; soleil.classList.remove('finie', 'mangeable'); ecarter(); compter(); roule(); $('[data-couper]').textContent = T('couper'); }
function compter() { const n = [1, 2, 4, 6, 8][coupes]; $('[data-parts]').textContent = n; const m = tr(TX.cp); $('[data-parts-mot]').textContent = n === 1 ? m[0] : n === 8 ? m[3](euro(5)) : n === 2 ? m[1] : m[2]; }
$('[data-couper]').onclick = () => { if (saisi) return; if (coupes > 3) return recommencer(); if (tour) return; jouer(1, fini); };
roulette.onclick = e => { if (e.detail === 0 && !tour) jouer(1, fini); };
roulette.addEventListener('pointerdown', e => { if (coupes > 3 || !soleil.classList.contains('pret')) return; cancelAnimationFrame(anim); saisi = { x: e.clientX, y: e.clientY, t: tour }; roulette.setPointerCapture(e.pointerId); soleil.classList.add('touche'); });
roulette.addEventListener('pointermove', e => { if (!saisi) return; const [a, b] = COUPES[coupes], A = dir(a), B = dir(b), u = [B[0] - A[0], B[1] - A[1]], n = Math.hypot(...u), k = 600 * geo.b.d * .9 / 600; tour = Math.min(1, Math.max(0, saisi.t + ((e.clientX - saisi.x) * u[0] + (e.clientY - saisi.y) * u[1]) / n / k)); roule(); if (tour > .93) { saisi = null; jouer(1, fini); } });
const lacher = e => { if (!saisi) return; const bouge = Math.hypot(e.clientX - saisi.x, e.clientY - saisi.y); saisi = null; tour > .4 || bouge < 6 ? jouer(1, fini) : jouer(0); };
roulette.addEventListener('pointerup', lacher); roulette.addEventListener('pointercancel', () => { if (saisi) { saisi = null; jouer(0); } });
PARTS.forEach((p, i) => p.el.onclick = () => { if (coupes < 4) return; const deja = p.el.classList.contains('leve'); ecarter(deja ? -1 : i); bulle.hidden = deja; const z = P(p.el.dataset.nom), [x, y] = dir(p.m); bulle.textContent = `${z.nom}, ${euro(z.part)}`; bulle.style.left = O[0] + x * 135 + 'px'; bulle.style.top = O[1] + y * 170 + 'px'; bulle.style.scale = 1 / (geo.b.d * .9 / 600); });

/* ---------- la côte ---------- */
const LIEUX = [['anconetana', 'Ancona', 13.515, 43.610, [215, 235]], ['monte-conero', 'Monte Conero', 13.604, 43.552, [470, 372]], ['due-sorelle', 'Due Sorelle', 13.633, 43.546, [880, 372]], ['sirolo', 'Sirolo', 13.613, 43.522, [455, 580]], ['numana', 'Numana', 13.620, 43.511, [872, 620]], ['castelfidardo', 'Castelfidardo', 13.546, 43.464, [262, 735]], ['loreto', 'Loreto', 13.609, 43.440, [500, 790]]];
const pr = (lo, la) => [(lo - 13.40) / .32 * 1000, (43.645 - la) * 4307];
function peindreCote() {
  const rive = 'M-2000-1000H-300C-200-300-160 0-60 40 40 90 100 60 156 73S290 104 328 90l20-26 24 8c14 26 38 40 65 57 40 30 52 70 79 108 30 40 56 76 93 108 24 22 54 26 78 43 20 14 32 24 32 38 0 24-8 38-10 61-2 20-16 28-15 43 1 16 8 24 9 43 4 36 12 62 22 95 18 56 34 98 56 150 16 40 30 64 44 99 14 38 34 90 60 160 60 90 90 160 100 300V2200H-2000z';
  $('[data-plan-conero]').innerHTML = `<svg viewBox="90 125 920 790" role="group" aria-label="${T('plan_c')}"><rect x="-2000" y="-1200" width="5000" height="3400" fill="#0F5566"/>
  <g class="onde">${[[640, 90], [820, 170], [560, 150], [900, 250], [760, 270], [930, 500], [800, 520], [900, 740], [830, 700], [930, 880], [960, 60], [440, 40]].map(([x, y]) => `<path d="M${x} ${y}q15-10 30 0t30 0 30 0"/>`).join('')}</g>
  <path d="${rive}" fill="none" stroke="#2B7C8D" stroke-width="54" stroke-linejoin="round"/><path d="${rive}" fill="none" stroke="#5AA3AE" stroke-width="22" stroke-linejoin="round"/><path class="terre" d="${rive}"/>
  <g class="terre2"><path d="M40 420q60-60 130-10 50-40 100 0l-20 30H50z"/><path d="M90 640q60-56 120-8 40-34 90 4l-16 26H100z"/><path d="M80 930q70-60 140-6 40-30 84 6l-14 28H90z"/><path d="M560 730q40-36 84 0 24-18 50 6l-10 20H568z"/><path d="M180 130q50-34 96 0l-8 20h-80z"/></g>
  <path class="mk-roc" d="M600 352c30 10 60 12 86 34 26 18 36 30 34 46-4 30-12 46-14 66l-26 6-60-60z"/><path class="mk-foret" d="M540 420c10-50 40-82 78-76 30 4 60 22 74 48 12 30-2 66-14 98-30 20-70 22-98 6-26-14-44-42-40-76z"/><path class="mk-foret2" d="M556 418c8-38 34-62 62-60 16 24 10 60 22 92-20 26-46 36-62 26-18-12-26-34-22-58z"/>
  <path d="M713 424l8-22 9 24zM728 432l7-17 8 19z" fill="#FFF7E8"/><text class="legende" x="812" y="118" transform="rotate(12 812 118)" lang="it" font-style="italic">Mare Adriatico</text>
  ${LIEUX.map(([id, nom, lo, la, [x, y]]) => { const [a, b] = pr(lo, la), mer = x > 760; return `<g class="ep${mer ? ' eau-t' : ''}" data-ep="${id}" tabindex="0" role="button" aria-label="${nom}, pizza ${P(id).nom}"><path class="tige" d="M${a} ${b}L${x} ${y}" ${mer ? 'style="stroke:#fff"' : ''}/><circle class="pied-p" cx="${a}" cy="${b}" r="9"/><image href="${img(id)}" x="${x - 62}" y="${y - 62}" width="124" height="124"/><text x="${x}" y="${y + 90}" text-anchor="middle">${nom}</text></g>`; }).join('')}</svg>`;
  $('[data-fiches]').innerHTML = LIEUX.map(([id, nom]) => { const p = P(id); return `<li data-f="${id}"><img src="${img(id)}" alt="" width="520" height="520" loading="lazy"><h2>${nom}</h2><p>${tr(COTE[id])}</p><p><button class="btn" data-voir="${id}">${T('la_pizza')} ${p.nom}, ${euro(p.part)}</button></p></li>`; }).join('');
  allumer(LIEUX[0][0]);
}
function allumer(id) { $$('.ep').forEach(g => { const v = g.dataset.ep === id; if (v && !g.classList.contains('vif')) g.parentNode.append(g); g.classList.toggle('vif', v); }); $$('[data-f]').forEach(l => l.classList.toggle('vif', l.dataset.f === id)); }
function viser(id) { const l = $(`[data-f="${id}"]`), large = innerWidth > 860, o = { behavior: calme() ? 'instant' : 'smooth' }; if (large) scrollTo({ top: l.getBoundingClientRect().top + scrollY - innerHeight / 2 + l.offsetHeight / 2, ...o }); else $('[data-fiches]').scrollTo({ left: l.offsetLeft - (innerWidth - l.offsetWidth) / 2, ...o }); }
const suivre = () => { if (page !== 'conero') return; const large = innerWidth > 860, c = large ? innerHeight * .5 : innerWidth / 2; let best, d = 1e9; $$('[data-f]').forEach(l => { const r = l.getBoundingClientRect(), x = Math.abs((large ? r.top + r.height / 2 : r.left + r.width / 2) - c); if (x < d) { d = x; best = l; } }); if (best && !best.classList.contains('vif')) allumer(best.dataset.f); };
addEventListener('scroll', suivre, { passive: true }); $('[data-fiches]').addEventListener('scroll', suivre, { passive: true });
$('[data-plan-conero]').addEventListener('click', e => { const g = e.target.closest('[data-ep]'); if (g) viser(g.dataset.ep); });
$('[data-plan-conero]').addEventListener('keydown', e => { const g = e.target.closest('[data-ep]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); viser(g.dataset.ep); } });

/* ---------- le lieu ---------- */
const MUR = [[IMG('photos/vitrine'), 'Huit pizzas sous la vitre', 'Eight pizzas behind the glass', 'Acht Pizzen hinter Glas', 'Oito pizzas atrás do vidro'], [IMG('photos/numana'), 'Moitié Numana, moitié Evandro', 'Half Numana, half Evandro', 'Halb Numana, halb Evandro', 'Metade Numana, metade Evandro'], [IMG('photos/soleil'), 'Au soleil de midi', 'In the midday sun', 'In der Mittagssonne', 'Ao sol do meio-dia'], [IMG('photos/ardoise'), 'Il reste des parts', 'Still a few slices left', 'Es gibt noch Stücke', 'Ainda há fatias'], [IMG('photos/tonno'), 'Tonno, oignon rouge', 'Tonno, red onion', 'Tonno, rote Zwiebel', 'Tonno, cebola roxa'], [IMG('photos/facade-nuit'), 'Le soir, rue des Bains', 'Evening, rue des Bains', 'Abends, rue des Bains', 'À noite, rue des Bains'], [IMG('photos/comptoir-detail'), 'Mortadella et Parma', 'Mortadella and Parma', 'Mortadella und Parma', 'Mortadella e Parma'], [IMG('photos/comptoir'), 'L’ardoise du comptoir', 'The slate counter', 'Die Schiefertheke', 'O balcão de ardósia']];
const volet = $('[data-volet]'); volet.oninput = () => volet.parentElement.style.setProperty('--p', volet.value + '%');

/* ---------- accueil ---------- */
function peindreAccueil() {
  $('[data-vraies]').innerHTML = AU_COMPTOIR.map(G => `<li><img src="${VRAI[G[0]][0]}" alt="" width="1400" height="1177" loading="lazy"><div>${G.map(id => `<button data-voir="${id}"><span><b class="nom">${P(id).nom}</b><span>${euro(P(id).part)} ${tr(TX.u.part)}</span></span><span class="plus">${$S('plus')}</span></button>`).join('')}</div></li>`).join('');
  $('[data-sept]').innerHTML = LIEUX.map(([id]) => `<li><button data-voir="${id}"><img src="${img(id)}" alt="" width="520" height="520" loading="lazy"><b class="nom">${P(id).nom}</b><span>${euro(P(id).part)} ${tr(TX.u.part)}</span></button></li>`).join('');
  $('[data-r-trio]').innerHTML = sec(img('margherita'), 0, 120) + sec(img('numana'), 120, 120) + sec(img('vegetariana'), 240, 120); $('[data-prix]').textContent = euro(2.5); $('[data-tard]').textContent = heure(180); $('[data-couper]').textContent = T(coupes > 3 ? 'entiere2' : 'couper');
  $('[data-mur]').innerHTML = MUR.map(([s, ...l]) => `<li><img src="${s}" alt="" loading="lazy"><p>${tr(l)}</p></li>`).join('');
  if (AVIS.length) { const u = $('[data-avis]'); u.hidden = false; u.innerHTML = AVIS.map(a => `<li><b>${'★'.repeat(a.note)}</b><p>${esc(a.texte)}</p><p>${esc(a.nom)}</p></li>`).join(''); }
}

/* ---------- venir : état, semaine, message ---------- */
function peindreEtat() {
  const h = horloge(), e = etat(h), p = phraseEtat(e), s = p.titre + (e.ouvert ? ' ' : ', ') + p.suite, prem = creneaux(0, 5, 15, REGLAGES.preparation)[0], auj = e.veille ? (h.js + 6) % 7 : h.js, m = e.veille ? h.min + 1440 : h.min, D = 660, pc = v => (v - D) / (1680 - D) * 100;
  $('[data-statut]').textContent = s; $('.statut').classList.toggle('ferme', !e.ouvert); const g = $('[data-etat-grand]'); g.innerHTML = `<em>${p.titre}</em>${e.ouvert ? ' ' : ', '}${p.suite}.`; g.classList.toggle('ferme', !e.ouvert);
  $('[data-accueil]').textContent = e.ouvert ? `${s}.${prem ? ' ' + { fr: `Retrait possible dès ${heureL(prem)}.`, en: `Pick up from ${heureL(prem)}.`, de: `Abholung ab ${heureL(prem)}.`, pt: `Levantamento a partir das ${heureL(prem)}.` }[LANGUE] : ''}` : `${s}. ${{ fr: 'Préparez votre commande, elle attendra l’ouverture.', en: 'Build your order now, for when we open.', de: 'Stellen Sie Ihre Bestellung schon jetzt für später zusammen.', pt: 'Prepare já a encomenda para quando abrirmos.' }[LANGUE]}`;
  const court = x => innerWidth < 1300 && x[1] - x[0] < 200 ? plage(x).replace(/\s?(h|Uhr)/g, '').replace(/\s?[ap]m|noon/g, y => y === 'noon' ? '12' : '') : plage(x);
  $('[data-semaine]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(j => `<div class="sj${j === auj ? ' auj' : ''}"><b>${nomJour(j).replace('-feira', '')}</b><div class="piste">${HORAIRES[j].map(x => `<span style="left:${pc(x[0])}%;width:${pc(x[1]) - pc(x[0])}%"><span class="sr">${plage(x)}</span><span aria-hidden="true">${court(x)}</span></span>`).join('')}${j === auj && m >= D && m <= 1680 ? `<i style="left:${pc(m)}%"></i>` : ''}</div></div>`).join('');
  const f = avisFerie(); $('[data-ferie]').hidden = !f; $('[data-ferie]').textContent = f; document.body.dataset.heure = h.min < 330 || h.min >= 1260 ? 'nuit' : h.min < 570 ? 'matin' : h.min < 1020 ? 'jour' : 'soir';
}
$('[data-copier]').onclick = async e => { const s = $('span', e.currentTarget), ok = await copier('Al Taglio, 28 rue des Bains, L-1212 Luxembourg'); s.textContent = ok ? T('copie') : '28 rue des Bains'; setTimeout(() => s.textContent = T('b_copier'), 2000); };
const mots = $('[data-contact]'), retour = $('[data-retour]'), complet = L => { const v = L.filter(n => !mots.elements[n].value.trim()); ['nom', 'joindre', 'message'].forEach(n => mots.elements[n].closest('label').classList.toggle('erreur', v.includes(n))); if (v.length) { mots.elements[v[0]].focus(); retour.textContent = T('il_manque'); } return !v.length; };
mots.onsubmit = async e => {
  e.preventDefault(); if (!complet(['nom', 'joindre', 'message'])) return; if (!enLigne) { retour.textContent = T('apercu'); return; }
  retour.textContent = T('envoi'); try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(mots)).toString() }); if (!r.ok) throw 0; mots.reset(); retour.textContent = T('envoye_m'); } catch { retour.textContent = T('rate_m'); }
};
$('[data-sms]').onclick = () => { if (complet(['message'])) { retour.textContent = ''; envoyerSms(mots.elements.message.value.trim() + (mots.elements.nom.value.trim() ? '\n' + mots.elements.nom.value.trim() : '')); } };

/* ---------- langue et démarrage ---------- */
function langue(l) {
  LANGUE = l; document.documentElement.lang = l; memoire.ecrire('langue', l); $('[data-langue]').value = l; $$('[data-t]').forEach(e => e.textContent = T(e.dataset.t)); $('[data-cherche]').placeholder = T('f_ph'); $$('nav').forEach(n => n.setAttribute('aria-label', $$('a', n).map(a => a.textContent.trim()).filter(Boolean).join(', ')));
  peindreAccueil(); peindreEnvies(); peindreListe(); peindreChoix(); peindreQuand(); peindreEtat(); peindreResa(); peindreCommande(); peindreCote(); compter(); if (envoye) peindreEnvoye(message()); if (l !== 'fr' || !enLigne) titrer();
}
$('[data-langue]').onchange = e => { langue(e.target.value); titrer(); };
if (!calme()) document.body.classList.add('vie');
langue(LANGUES.includes(memoire.lire('langue')) ? memoire.lire('langue') : !APERCU && LANGUES.find(l => navigator.language?.startsWith(l)) || 'fr');
montrer(enLigne ? page : depuisAdresse()); roule(); document.fonts?.ready.then(mesurer); new ResizeObserver(mesurer).observe(scene);
setInterval(() => { peindreEtat(); if (!cmd.contains(document.activeElement)) { peindreQuand(); peindreTicket(); } }, 30000);
